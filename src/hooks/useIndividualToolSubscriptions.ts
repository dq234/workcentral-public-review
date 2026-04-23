import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface ToolPlan {
  id: string;
  tool_id: string;
  tool_name: string;
  plan_type: 'basic' | 'pro' | 'enterprise';
  billing_cycle: 'monthly' | 'yearly';
  price_ngn: number;
  price_usd: number;
  features: string[];
  usage_limits: Record<string, any>;
  description: string;
  target_audience: string;
  yearly_discount_percent?: number;
}

export interface ToolSubscription {
  id: string;
  tool_id: string;
  tool_name: string;
  plan_type: string;
  status: 'active' | 'cancelled' | 'paused' | 'expired';
  billing_cycle: string;
  amount_ngn: number;
  payment_provider: string;
  current_period_start: string;
  current_period_end: string;
  usage_data: Record<string, any>;
  usage_limits: Record<string, any>;
}

export interface AvailableTool {
  toolId: string;
  plans: ToolPlan[];
}

export function useIndividualToolSubscriptions() {
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState<ToolSubscription[]>([]);
  const [availableTools, setAvailableTools] = useState<AvailableTool[]>([]);
  const [plansByTool, setPlansByTool] = useState<Record<string, ToolPlan[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUserSubscriptions = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase.functions.invoke('get-user-tool-subscriptions', {
        headers: {
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
        },
      });

      if (error) {
        throw error;
      }

      setSubscriptions(data.activeSubscriptions || []);
      setAvailableTools(data.availableTools || []);
      setPlansByTool(data.plansByTool || {});

    } catch (err) {
      console.error('Error fetching subscriptions:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch subscriptions');
      toast.error('Failed to fetch your subscriptions');
    } finally {
      setLoading(false);
    }
  };

  const subscribeToTool = async (
    toolId: string,
    planType: 'basic' | 'pro' | 'enterprise',
    billingCycle: 'monthly' | 'yearly',
    paymentProvider: 'paystack' | 'flutterwave'
  ) => {
    if (!user) {
      toast.error('Please log in to subscribe');
      return { success: false };
    }

    try {
      const { data, error } = await supabase.functions.invoke('create-tool-subscription', {
        body: {
          toolId,
          planType,
          billingCycle,
          paymentProvider,
        },
        headers: {
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
        },
      });

      if (error) {
        throw error;
      }

      if (data.success && data.paymentUrl) {
        // Open payment URL in new tab
        window.open(data.paymentUrl, '_blank');
        toast.success('Redirecting to payment...');
        return { success: true, paymentUrl: data.paymentUrl };
      } else {
        throw new Error(data.error || 'Failed to create subscription');
      }
    } catch (err) {
      console.error('Error creating subscription:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to create subscription';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const cancelSubscription = async (subscriptionId: string) => {
    if (!user) {
      toast.error('Please log in to cancel subscription');
      return { success: false };
    }

    try {
      const { data, error } = await supabase.functions.invoke('cancel-tool-subscription', {
        body: { subscriptionId },
        headers: {
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
        },
      });

      if (error) {
        throw error;
      }

      if (data.success) {
        toast.success('Subscription cancelled successfully');
        await fetchUserSubscriptions(); // Refresh subscriptions
        return { success: true };
      } else {
        throw new Error(data.error || 'Failed to cancel subscription');
      }
    } catch (err) {
      console.error('Error cancelling subscription:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to cancel subscription';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const getToolSubscription = (toolId: string): ToolSubscription | null => {
    return subscriptions.find(sub => sub.tool_id === toolId && sub.status === 'active') || null;
  };

  const isToolSubscribed = (toolId: string): boolean => {
    return getToolSubscription(toolId) !== null;
  };

  const getToolPlans = (toolId: string): ToolPlan[] => {
    return plansByTool[toolId] || [];
  };

  useEffect(() => {
    fetchUserSubscriptions();
  }, [user]);

  return {
    subscriptions,
    availableTools,
    plansByTool,
    loading,
    error,
    subscribeToTool,
    cancelSubscription,
    getToolSubscription,
    isToolSubscribed,
    getToolPlans,
    refreshSubscriptions: fetchUserSubscriptions,
  };
}