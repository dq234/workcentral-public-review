
import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '@/integrations/supabase/client';

export interface UserSubscription {
  id: string;
  user_id: string;
  billing_plan_id: string;
  status: 'active' | 'canceled' | 'expired' | 'past_due';
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  stripe_subscription_id?: string;
  stripe_customer_id?: string;
  created_at: string;
  updated_at: string;
  plan?: {
    id: string;
    name: string;
    description: string;
    price: number;
    billing_period: string;
    features: string[];
    is_active: boolean;
  };
}

export const useSubscription = () => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubscription = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        // Query real subscription data from database
        const { data: subscription, error } = await supabase
          .from('user_subscriptions')
          .select(`
            *,
            plan:billing_plans!billing_plan_id (*)
          `)
          .eq('user_id', user.id)
          .eq('status', 'active')
          .single();

        if (error) {
          console.log('No active subscription found:', error);
          setSubscription(null);
        } else {
          setSubscription({
            ...subscription,
            plan: subscription.plan ? {
              ...subscription.plan,
              features: Array.isArray(subscription.plan.features) ? subscription.plan.features : []
            } : undefined
          } as UserSubscription);
        }
      } catch (error) {
        console.error('Error fetching subscription:', error);
        setSubscription(null);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscription();
  }, [user]);

  const hasFeatureAccess = (featureName: string): boolean => {
    if (!subscription || !subscription.plan) return false;
    
    const features = subscription.plan.features;
    return features.some(feature => 
      feature.toLowerCase().includes(featureName.toLowerCase()) ||
      featureName.toLowerCase().includes(feature.toLowerCase())
    );
  };

  const canAccessCRM = (): boolean => {
    return hasFeatureAccess('CRM') || hasFeatureAccess('Full CRM') || hasFeatureAccess('Unlimited CRM');
  };

  const canAccessDigitalTools = (): boolean => {
    return hasFeatureAccess('Digital Tools') || hasFeatureAccess('All Digital Tools');
  };

  const canAccessAnalytics = (): boolean => {
    return hasFeatureAccess('Analytics') || hasFeatureAccess('Basic Analytics') || hasFeatureAccess('Advanced Analytics');
  };

  const getContactLimit = (): number => {
    if (!subscription || !subscription.plan) return 0;
    
    const features = subscription.plan.features;
    const crmFeature = features.find(f => f.includes('CRM'));
    
    if (crmFeature?.includes('Unlimited')) return Infinity;
    if (crmFeature?.includes('100')) return 100;
    if (crmFeature?.includes('5')) return 5;
    
    return 0;
  };

  const getWorkspaceLimit = (): number => {
    if (!subscription || !subscription.plan) return 0;
    
    const features = subscription.plan.features;
    const workspaceFeature = features.find(f => f.includes('Workspace'));
    
    if (workspaceFeature?.includes('Unlimited') || workspaceFeature?.includes('Custom')) return Infinity;
    if (workspaceFeature?.includes('10')) return 10;
    if (workspaceFeature?.includes('3')) return 3;
    if (workspaceFeature?.includes('1')) return 1;
    
    return 0;
  };

  return {
    subscription,
    loading,
    hasFeatureAccess,
    canAccessCRM,
    canAccessDigitalTools,
    canAccessAnalytics,
    getContactLimit,
    getWorkspaceLimit
  };
};
