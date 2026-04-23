import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { subscriptionService, UserSubscription, BillingPlan } from '@/services/subscriptionService';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const useRealSubscription = () => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [availablePlans, setAvailablePlans] = useState<BillingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);

  const loadSubscriptionData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const [userSub, plans] = await Promise.all([
        subscriptionService.getUserSubscription(user.id),
        subscriptionService.getBillingPlans()
      ]);

      setSubscription(userSub);
      setAvailablePlans(plans);
    } catch (error) {
      console.error('Error loading subscription data:', error);
      toast.error('Failed to load subscription data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubscriptionData();
  }, [user]);

  const upgradeSubscription = async (planId: string) => {
    if (!user) return;

    try {
      setUpgrading(true);
      
      // Create checkout session with Supabase edge function
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { planId }
      });

      if (error) {
        console.error('Edge function error:', error);
        throw new Error(error.message || 'Edge Function returned a non-2xx status code');
      }

      if (data?.success && data?.checkoutUrl) {
        // Redirect to checkout (in dev mode, this immediately processes)
        window.location.href = data.checkoutUrl;
      } else if (data?.success) {
        toast.success('Subscription upgraded successfully!');
        await loadSubscriptionData();
      } else {
        throw new Error(data?.error || 'Failed to create checkout session');
      }
    } catch (error) {
      console.error('Error upgrading subscription:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to upgrade subscription');
    } finally {
      setUpgrading(false);
    }
  };

  const cancelSubscription = async () => {
    if (!subscription) return;

    try {
      const result = await subscriptionService.cancelSubscription(subscription.id, true);
      
      if (result.success) {
        toast.success('Subscription will be canceled at the end of the current period');
        await loadSubscriptionData(); // Refresh data
      } else {
        toast.error(result.error || 'Failed to cancel subscription');
      }
    } catch (error) {
      console.error('Error canceling subscription:', error);
      toast.error('Failed to cancel subscription');
    }
  };

  const renewSubscription = async () => {
    if (!subscription) return;

    try {
      // Extend current period by 30 days
      const newEndDate = new Date(subscription.current_period_end);
      newEndDate.setDate(newEndDate.getDate() + 30);

      const result = await subscriptionService.updateSubscription(subscription.id, {
        current_period_end: newEndDate.toISOString(),
        cancel_at_period_end: false
      });

      if (result.success) {
        setSubscription(result.subscription || null);
        toast.success('Subscription renewed successfully!');
      } else {
        toast.error(result.error || 'Failed to renew subscription');
      }
    } catch (error) {
      console.error('Error renewing subscription:', error);
      toast.error('Failed to renew subscription');
    }
  };

  // Calculate days until renewal
  const getDaysUntilRenewal = () => {
    if (!subscription) return 0;
    const renewalDate = new Date(subscription.current_period_end);
    const today = new Date();
    const diffTime = renewalDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  // Get current plan details
  const getCurrentPlan = () => {
    return subscription?.plan || availablePlans.find(p => p.id === subscription?.billing_plan_id);
  };

  // Get upgrade options (plans that cost more than current)
  const getUpgradeOptions = () => {
    const currentPlan = getCurrentPlan();
    if (!currentPlan) return availablePlans;
    
    return availablePlans.filter(plan => plan.price > currentPlan.price);
  };

  return {
    subscription,
    availablePlans,
    loading,
    upgrading,
    upgradeSubscription,
    cancelSubscription,
    renewSubscription,
    getDaysUntilRenewal,
    getCurrentPlan,
    getUpgradeOptions,
    refreshData: loadSubscriptionData
  };
};