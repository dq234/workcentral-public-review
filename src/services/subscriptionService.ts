
import { supabase } from '@/integrations/supabase/client';

export interface BillingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  billing_period: string;
  features: string[];
  is_active: boolean;
}

export interface UserSubscription {
  id: string;
  user_id: string;
  billing_plan_id: string;
  status: 'active' | 'canceled' | 'expired' | 'past_due';
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
  plan?: BillingPlan;
}

class SubscriptionService {
  async getBillingPlans(): Promise<BillingPlan[]> {
    try {
      const { data, error } = await supabase
        .from('billing_plans')
        .select('*')
        .eq('is_active', true);

      if (error) throw error;

      return (data || []).map(plan => ({
        ...plan,
        features: Array.isArray(plan.features) ? plan.features : []
      })) as BillingPlan[];
    } catch (error) {
      console.error('Error fetching billing plans:', error);
      throw error;
    }
  }

  async getUserSubscription(userId: string): Promise<UserSubscription | null> {
    try {
      const { data: subscription, error } = await supabase
        .from('user_subscriptions')
        .select(`
          *,
          plan:billing_plans!billing_plan_id (*)
        `)
        .eq('user_id', userId)
        .eq('status', 'active')
        .single();

      if (error) {
        console.log('No active subscription found for user:', userId);
        return null;
      }

      return {
        ...subscription,
        plan: subscription.plan ? {
          ...subscription.plan,
          features: Array.isArray(subscription.plan.features) ? subscription.plan.features : []
        } : undefined
      } as UserSubscription;
    } catch (error) {
      console.error('Error fetching user subscription:', error);
      return null;
    }
  }

  async createSubscription(userId: string, planId: string, paymentData?: any): Promise<{ success: boolean; subscription?: UserSubscription; error?: string }> {
    try {
      const { data: subscription, error } = await supabase
        .from('user_subscriptions')
        .insert({
          user_id: userId,
          billing_plan_id: planId,
          status: 'active',
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          cancel_at_period_end: false
        })
        .select(`
          *,
          plan:billing_plans!billing_plan_id (*)
        `)
        .single();

      if (error) throw error;

      return { 
        success: true, 
        subscription: {
          ...subscription,
          plan: subscription.plan ? {
            ...subscription.plan,
            features: Array.isArray(subscription.plan.features) ? subscription.plan.features : []
          } : undefined
        } as UserSubscription
      };
    } catch (error) {
      console.error('Error creating subscription:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Failed to create subscription' };
    }
  }

  async updateSubscription(subscriptionId: string, updates: Partial<UserSubscription>): Promise<{ success: boolean; subscription?: UserSubscription; error?: string }> {
    try {
      const { data: subscription, error } = await supabase
        .from('user_subscriptions')
        .update(updates)
        .eq('id', subscriptionId)
        .select(`
          *,
          plan:billing_plans!billing_plan_id (*)
        `)
        .single();

      if (error) throw error;

      return { 
        success: true, 
        subscription: {
          ...subscription,
          plan: subscription.plan ? {
            ...subscription.plan,
            features: Array.isArray(subscription.plan.features) ? subscription.plan.features : []
          } : undefined
        } as UserSubscription
      };
    } catch (error) {
      console.error('Error updating subscription:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Failed to update subscription' };
    }
  }

  async cancelSubscription(subscriptionId: string, cancelAtPeriodEnd: boolean = true): Promise<{ success: boolean; error?: string }> {
    try {
      const updates = cancelAtPeriodEnd 
        ? { cancel_at_period_end: true }
        : { status: 'canceled' as const, cancel_at_period_end: true };

      const { error } = await supabase
        .from('user_subscriptions')
        .update(updates)
        .eq('id', subscriptionId);

      if (error) throw error;

      return { success: true };
    } catch (error) {
      console.error('Error canceling subscription:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Failed to cancel subscription' };
    }
  }
}

export const subscriptionService = new SubscriptionService();
