
import { supabase } from '@/integrations/supabase/client';
import { BILLING_PLAN_IDS, DEFAULT_BILLING_PLANS } from './subscriptionConstants';

export interface BillingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  billing_period: string;
  features: string[];
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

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
  plan?: BillingPlan;
}

export interface CreateSubscriptionResult {
  success: boolean;
  subscription?: UserSubscription;
  error?: string;
}

export interface UpdateSubscriptionResult {
  success: boolean;
  subscription?: UserSubscription;
  error?: string;
}

export const realSubscriptionService = {
  async getUserSubscription(userId: string): Promise<UserSubscription | null> {
    try {
      const { data, error } = await supabase
        .from('user_subscriptions')
        .select(`
          *,
          billing_plans(*)
        `)
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching user subscription:', error);
        return null;
      }

      // Transform the data to match our interface
      return {
        ...data,
        plan: data.billing_plans ? {
          ...data.billing_plans,
          features: Array.isArray(data.billing_plans.features) 
            ? data.billing_plans.features 
            : JSON.parse(data.billing_plans.features as string || '[]')
        } : undefined
      } as UserSubscription;
    } catch (error) {
      console.error('Error in getUserSubscription:', error);
      return null;
    }
  },

  async getBillingPlans(): Promise<BillingPlan[]> {
    try {
      const { data, error } = await supabase
        .from('billing_plans')
        .select('*')
        .eq('is_active', true)
        .order('price', { ascending: true });

      if (error) {
        console.error('Error fetching billing plans:', error);
        return DEFAULT_BILLING_PLANS;
      }

      // Transform the data to ensure features is a string array
      return (data || []).map(plan => ({
        ...plan,
        features: Array.isArray(plan.features) 
          ? plan.features as string[]
          : JSON.parse(plan.features as string || '[]')
      })) as BillingPlan[];
    } catch (error) {
      console.error('Error in getBillingPlans:', error);
      return DEFAULT_BILLING_PLANS;
    }
  },

  async createSubscription(
    userId: string, 
    planId: string, 
    paymentData?: any
  ): Promise<CreateSubscriptionResult> {
    try {
      // Calculate period end based on billing period
      const currentPeriodStart = new Date();
      const currentPeriodEnd = new Date();
      currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1); // Default to monthly

      const { data, error } = await supabase
        .from('user_subscriptions')
        .insert({
          user_id: userId,
          billing_plan_id: planId,
          status: 'active',
          current_period_start: currentPeriodStart.toISOString(),
          current_period_end: currentPeriodEnd.toISOString(),
          cancel_at_period_end: false,
          stripe_subscription_id: paymentData?.stripeSubscriptionId,
          stripe_customer_id: paymentData?.stripeCustomerId
        })
        .select(`
          *,
          billing_plans(*)
        `)
        .single();

      if (error) {
        console.error('Error creating subscription:', error);
        return { success: false, error: error.message };
      }

      return { 
        success: true, 
        subscription: {
          ...data,
          plan: data.billing_plans ? {
            ...data.billing_plans,
            features: Array.isArray(data.billing_plans.features) 
              ? data.billing_plans.features 
              : JSON.parse(data.billing_plans.features as string || '[]')
          } : undefined
        } as UserSubscription
      };
    } catch (error) {
      console.error('Error in createSubscription:', error);
      return { success: false, error: 'Failed to create subscription' };
    }
  },

  async updateSubscription(
    subscriptionId: string, 
    updates: Partial<UserSubscription>
  ): Promise<UpdateSubscriptionResult> {
    try {
      const { data, error } = await supabase
        .from('user_subscriptions')
        .update(updates)
        .eq('id', subscriptionId)
        .select(`
          *,
          billing_plans(*)
        `)
        .single();

      if (error) {
        console.error('Error updating subscription:', error);
        return { success: false, error: error.message };
      }

      return { 
        success: true, 
        subscription: {
          ...data,
          plan: data.billing_plans ? {
            ...data.billing_plans,
            features: Array.isArray(data.billing_plans.features) 
              ? data.billing_plans.features 
              : JSON.parse(data.billing_plans.features as string || '[]')
          } : undefined
        } as UserSubscription
      };
    } catch (error) {
      console.error('Error in updateSubscription:', error);
      return { success: false, error: 'Failed to update subscription' };
    }
  },

  async cancelSubscription(
    subscriptionId: string, 
    cancelAtPeriodEnd: boolean = true
  ): Promise<UpdateSubscriptionResult> {
    try {
      const updates: Partial<UserSubscription> = {
        cancel_at_period_end: cancelAtPeriodEnd
      };

      // If not canceling at period end, cancel immediately
      if (!cancelAtPeriodEnd) {
        updates.status = 'canceled';
      }

      const { data, error } = await supabase
        .from('user_subscriptions')
        .update(updates)
        .eq('id', subscriptionId)
        .select(`
          *,
          billing_plans(*)
        `)
        .single();

      if (error) {
        console.error('Error canceling subscription:', error);
        return { success: false, error: error.message };
      }

      return { 
        success: true, 
        subscription: {
          ...data,
          plan: data.billing_plans ? {
            ...data.billing_plans,
            features: Array.isArray(data.billing_plans.features) 
              ? data.billing_plans.features 
              : JSON.parse(data.billing_plans.features as string || '[]')
          } : undefined
        } as UserSubscription
      };
    } catch (error) {
      console.error('Error in cancelSubscription:', error);
      return { success: false, error: 'Failed to cancel subscription' };
    }
  },

  async ensureBillingPlansExist(): Promise<void> {
    try {
      // Check if billing plans exist
      const { data: existingPlans } = await supabase
        .from('billing_plans')
        .select('id')
        .limit(1);

      // If no plans exist, insert the default ones
      if (!existingPlans || existingPlans.length === 0) {
        const { error } = await supabase
          .from('billing_plans')
          .insert(DEFAULT_BILLING_PLANS);

        if (error) {
          console.error('Error inserting default billing plans:', error);
        }
      }
    } catch (error) {
      console.error('Error in ensureBillingPlansExist:', error);
    }
  }
};
