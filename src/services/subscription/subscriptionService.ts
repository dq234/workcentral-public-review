import { supabase } from '@/integrations/supabase/client';

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  billing_period: string;
  features: string[];
  description?: string;
}

export interface UserSubscription {
  id: string;
  user_id: string;
  billing_plan_id: string;
  status: string;
  current_period_start: string;
  current_period_end: string;
  created_at: string;
  updated_at: string;
}

export interface FeatureAccess {
  feature: string;
  enabled: boolean;
  used?: boolean;
  remaining?: number;
}

// Get all billing plans
export const getBillingPlans = async (): Promise<SubscriptionPlan[]> => {
  const { data, error } = await supabase
    .from('billing_plans')
    .select('*')
    .eq('is_active', true)
    .order('price', { ascending: true });

  if (error) throw error;
  
  return (data || []).map(plan => ({
    id: plan.id,
    name: plan.name,
    price: plan.price,
    billing_period: plan.billing_period,
    features: Array.isArray(plan.features) ? plan.features.map(f => String(f)) : [],
    description: plan.description
  }));
};

// Get current user subscription
export const getCurrentSubscription = async (): Promise<UserSubscription | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('user_subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
};

// Get user subscriptions
export const getUserSubscriptions = async (): Promise<UserSubscription[]> => {
  const { data, error } = await supabase
    .from('user_subscriptions')
    .select('*');

  if (error) throw error;
  return data || [];
};

// Create subscription
export const createSubscription = async (planId: string): Promise<UserSubscription> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('user_subscriptions')
    .insert({
      user_id: user.id,
      billing_plan_id: planId,
      status: 'active',
      current_period_start: new Date().toISOString(),
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Cancel subscription
export const cancelSubscription = async (subscriptionId: string): Promise<void> => {
  const { error } = await supabase
    .from('user_subscriptions')
    .update({ status: 'cancelled' })
    .eq('id', subscriptionId);

  if (error) throw error;
};

// Check feature access - simplified implementation
export const checkFeatureAccess = async (feature: string): Promise<FeatureAccess[]> => {
  return [];
};

// Check quota usage - simplified implementation
export const checkQuotaUsage = async (quotaType: string): Promise<FeatureAccess | null> => {
  return null;
};

// Increment feature usage - simplified implementation
export const incrementFeatureUsage = async (feature: string, amount: number = 1): Promise<boolean> => {
  return true;
};

// Get subscription features
export const getSubscriptionFeatures = async (subscriptionId?: string): Promise<any> => {
  let subscription: UserSubscription | null = null;
  
  if (subscriptionId) {
    const { data } = await supabase.from('user_subscriptions').select('*').eq('id', subscriptionId).single();
    subscription = data;
  } else {
    subscription = await getCurrentSubscription();
  }

  if (!subscription) {
    return {
      modules: { enabled: false, limits: null },
      storage: { enabled: false, limits: null },
      users: { enabled: false, limits: null },
      office: { enabled: false, limits: null },
      api: { enabled: false, limits: null },
      analytics: { enabled: false, retention: 30 },
      ai: { enabled: false, limits: null },
      support: { level: 'basic', priority: 'normal' }
    };
  }

  const { data: plan, error: planError } = await supabase
    .from('billing_plans')
    .select('*')
    .eq('id', subscription.billing_plan_id)
    .single();

  if (planError || !plan) throw new Error('Plan not found');

  const features = Array.isArray(plan.features) ? plan.features.map(f => String(f)) : [];

  return {
    modules: {
      enabled: features.includes('all_modules'),
      limits: null
    },
    storage: {
      enabled: features.includes('unlimited_storage'),
      limits: features.includes('unlimited_storage') ? null : { size: '10GB' }
    },
    users: {
      enabled: true,
      limits: features.includes('unlimited_users') ? null : { count: 10 }
    },
    office: {
      enabled: features.includes('office_spaces'),
      limits: null
    },
    api: {
      enabled: features.includes('api_access'),
      limits: null
    },
    analytics: {
      enabled: features.includes('advanced_analytics'),
      retention: 30
    },
    ai: {
      enabled: features.includes('ai_assistant'),
      limits: null
    },
    support: {
      level: features.includes('priority_support') ? 'priority' : 'basic',
      priority: features.includes('priority_support') ? 'high' : 'normal'
    }
  };
};

// Billing history
export const getBillingHistory = async (): Promise<any[]> => {
  return [];
};

// Usage analytics
export const getUsageAnalytics = async (): Promise<any> => {
  return {
    currentPeriod: {
      start: new Date().toISOString(),
      end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    },
    usage: {
      storage: { used: 0, limit: null },
      api: { used: 0, limit: null },
      users: { used: 1, limit: null }
    }
  };
};