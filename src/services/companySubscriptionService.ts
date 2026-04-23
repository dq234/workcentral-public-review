
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

// Type definitions
export interface CompanySubscription {
  id: string;
  company_id: string;
  plan_id: string;
  status: string;
  seats_purchased: number;
  seats_used: number;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  created_at: string;
  updated_at: string;
  plan?: CompanySubscriptionPlan;
}

export interface CompanySubscriptionPlan {
  id: string;
  name: string;
  description: string | null;
  base_price: number;
  price_per_seat: number;
  billing_period: string;
  max_seats: number | null;
  included_seats: number;
  features: string[];
  service_quotas: Record<string, any>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CompanySeatAssignment {
  id: string;
  company_subscription_id: string;
  user_id: string;
  seat_type: string;
  is_active: boolean;
  assigned_by: string | null;
  assigned_at: string;
  created_at: string;
  updated_at: string;
  user?: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
  };
}

export interface CompanyServiceEntitlement {
  id: string;
  company_subscription_id: string;
  service_type: string;
  quota_limit: number | null;
  quota_used: number;
  is_unlimited: boolean;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

// Helper functions for type conversion
const convertJsonArrayToStringArray = (jsonArray: any): string[] => {
  if (!Array.isArray(jsonArray)) return [];
  return jsonArray.filter(item => typeof item === 'string');
};

const convertJsonToObject = (json: any): Record<string, any> => {
  if (typeof json === 'object' && json !== null) {
    return json;
  }
  return {};
};

export const companySubscriptionService = {
  async getCompanySubscription(companyId: string): Promise<CompanySubscription | null> {
    try {
      const { data, error } = await supabase
        .from('company_subscriptions')
        .select(`
          *,
          plan:company_subscription_plans(*)
        `)
        .eq('company_id', companyId)
        .eq('status', 'active')
        .single();

      if (error) {
        console.error('Error fetching company subscription:', error);
        return null;
      }

      if (!data) return null;

      // Transform the plan data if it exists
      let transformedPlan: CompanySubscriptionPlan | undefined;
      if (data.plan) {
        transformedPlan = {
          ...data.plan,
          features: convertJsonArrayToStringArray(data.plan.features),
          service_quotas: convertJsonToObject(data.plan.service_quotas)
        };
      }

      return {
        ...data,
        plan: transformedPlan
      };
    } catch (error) {
      console.error('Error in getCompanySubscription:', error);
      return null;
    }
  },

  async getCompanySubscriptionPlans(): Promise<CompanySubscriptionPlan[]> {
    try {
      const { data, error } = await supabase
        .from('company_subscription_plans')
        .select('*')
        .eq('is_active', true)
        .order('base_price', { ascending: true });

      if (error) {
        console.error('Error fetching subscription plans:', error);
        return [];
      }

      // Transform the data to match our interface
      return (data || []).map(plan => ({
        ...plan,
        features: convertJsonArrayToStringArray(plan.features),
        service_quotas: convertJsonToObject(plan.service_quotas)
      }));
    } catch (error) {
      console.error('Error in getCompanySubscriptionPlans:', error);
      return [];
    }
  },

  async getSeatAssignments(companyId: string): Promise<CompanySeatAssignment[]> {
    try {
      // First get the company subscription
      const { data: subscription } = await supabase
        .from('company_subscriptions')
        .select('id')
        .eq('company_id', companyId)
        .eq('status', 'active')
        .single();

      if (!subscription) {
        return [];
      }

      // Get seat assignments
      const { data: assignments, error } = await supabase
        .from('company_seat_assignments')
        .select('*')
        .eq('company_subscription_id', subscription.id)
        .eq('is_active', true);

      if (error) {
        console.error('Error fetching seat assignments:', error);
        return [];
      }

      if (!assignments || assignments.length === 0) {
        return [];
      }

      // Get user details for each assignment
      const userIds = assignments.map(a => a.user_id);
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, email, first_name, last_name')
        .in('id', userIds);

      // Combine assignments with user data
      return assignments.map(assignment => {
        const user = profiles?.find(p => p.id === assignment.user_id);
        return {
          ...assignment,
          user: user ? {
            id: user.id,
            email: user.email || '',
            first_name: user.first_name || '',
            last_name: user.last_name || ''
          } : undefined
        };
      });
    } catch (error) {
      console.error('Error in getSeatAssignments:', error);
      return [];
    }
  },

  async getServiceEntitlements(companyId: string): Promise<CompanyServiceEntitlement[]> {
    try {
      // First get the company subscription
      const { data: subscription } = await supabase
        .from('company_subscriptions')
        .select('id')
        .eq('company_id', companyId)
        .eq('status', 'active')
        .single();

      if (!subscription) {
        return [];
      }

      const { data, error } = await supabase
        .from('company_service_entitlements')
        .select('*')
        .eq('company_subscription_id', subscription.id);

      if (error) {
        console.error('Error fetching service entitlements:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getServiceEntitlements:', error);
      return [];
    }
  },

  async createCompanySubscription(
    companyId: string,
    planId: string,
    seatsPurchased: number,
    paymentData?: any
  ): Promise<{ success: boolean; error?: string; subscription?: CompanySubscription }> {
    try {
      const currentPeriodStart = new Date();
      const currentPeriodEnd = new Date();
      currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1);

      const { data, error } = await supabase
        .from('company_subscriptions')
        .insert({
          company_id: companyId,
          plan_id: planId,
          seats_purchased: seatsPurchased,
          seats_used: 0,
          current_period_start: currentPeriodStart.toISOString(),
          current_period_end: currentPeriodEnd.toISOString(),
          status: 'active'
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating subscription:', error);
        return { success: false, error: error.message };
      }

      return { success: true, subscription: data };
    } catch (error) {
      console.error('Error in createCompanySubscription:', error);
      return { success: false, error: 'Failed to create subscription' };
    }
  },

  async assignSeat(
    subscriptionId: string,
    userId: string,
    assignedBy: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Check if user is already assigned
      const { data: existingAssignment } = await supabase
        .from('company_seat_assignments')
        .select('id')
        .eq('company_subscription_id', subscriptionId)
        .eq('user_id', userId)
        .eq('is_active', true)
        .single();

      if (existingAssignment) {
        return { success: false, error: 'User already has an active seat assignment' };
      }

      // Check available seats
      const { data: subscription } = await supabase
        .from('company_subscriptions')
        .select('seats_purchased, seats_used')
        .eq('id', subscriptionId)
        .single();

      if (!subscription) {
        return { success: false, error: 'Subscription not found' };
      }

      if (subscription.seats_used >= subscription.seats_purchased) {
        return { success: false, error: 'No available seats' };
      }

      // Create seat assignment
      const { error: assignError } = await supabase
        .from('company_seat_assignments')
        .insert({
          company_subscription_id: subscriptionId,
          user_id: userId,
          assigned_by: assignedBy,
          seat_type: 'standard',
          is_active: true
        });

      if (assignError) {
        console.error('Error assigning seat:', assignError);
        return { success: false, error: assignError.message };
      }

      // Update seats used count
      const { error: updateError } = await supabase
        .from('company_subscriptions')
        .update({ 
          seats_used: subscription.seats_used + 1,
          updated_at: new Date().toISOString()
        })
        .eq('id', subscriptionId);

      if (updateError) {
        console.error('Error updating seats used:', updateError);
        return { success: false, error: updateError.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Error in assignSeat:', error);
      return { success: false, error: 'Failed to assign seat' };
    }
  },

  async unassignSeat(
    subscriptionId: string,
    userId: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Find and deactivate the seat assignment
      const { data: assignment, error: findError } = await supabase
        .from('company_seat_assignments')
        .select('id')
        .eq('company_subscription_id', subscriptionId)
        .eq('user_id', userId)
        .eq('is_active', true)
        .single();

      if (findError || !assignment) {
        return { success: false, error: 'Seat assignment not found' };
      }

      const { error: updateError } = await supabase
        .from('company_seat_assignments')
        .update({ 
          is_active: false,
          updated_at: new Date().toISOString()
        })
        .eq('id', assignment.id);

      if (updateError) {
        console.error('Error deactivating seat:', updateError);
        return { success: false, error: updateError.message };
      }

      // Update seats used count
      const { data: subscription } = await supabase
        .from('company_subscriptions')
        .select('seats_used')
        .eq('id', subscriptionId)
        .single();

      if (subscription && subscription.seats_used > 0) {
        const { error: countError } = await supabase
          .from('company_subscriptions')
          .update({ 
            seats_used: subscription.seats_used - 1,
            updated_at: new Date().toISOString()
          })
          .eq('id', subscriptionId);

        if (countError) {
          console.error('Error updating seats used:', countError);
        }
      }

      return { success: true };
    } catch (error) {
      console.error('Error in unassignSeat:', error);
      return { success: false, error: 'Failed to unassign seat' };
    }
  },

  async checkServiceAccess(companyId: string, serviceType: string): Promise<boolean> {
    try {
      const { data: subscription } = await supabase
        .from('company_subscriptions')
        .select('id')
        .eq('company_id', companyId)
        .eq('status', 'active')
        .single();

      if (!subscription) return false;

      const { data: entitlement } = await supabase
        .from('company_service_entitlements')
        .select('is_enabled, quota_limit, quota_used, is_unlimited')
        .eq('company_subscription_id', subscription.id)
        .eq('service_type', serviceType)
        .single();

      if (!entitlement || !entitlement.is_enabled) return false;

      if (entitlement.is_unlimited) return true;

      return entitlement.quota_limit === null || 
             entitlement.quota_used < entitlement.quota_limit;
    } catch (error) {
      console.error('Error checking service access:', error);
      return false;
    }
  },

  async incrementServiceUsage(
    companyId: string,
    serviceType: string,
    increment: number = 1
  ): Promise<boolean> {
    try {
      const { data: subscription } = await supabase
        .from('company_subscriptions')
        .select('id')
        .eq('company_id', companyId)
        .eq('status', 'active')
        .single();

      if (!subscription) return false;

      const { data: entitlement } = await supabase
        .from('company_service_entitlements')
        .select('id, quota_used, quota_limit, is_unlimited')
        .eq('company_subscription_id', subscription.id)
        .eq('service_type', serviceType)
        .single();

      if (!entitlement) return false;

      // Check if increment would exceed limit
      if (!entitlement.is_unlimited && entitlement.quota_limit !== null) {
        if (entitlement.quota_used + increment > entitlement.quota_limit) {
          return false;
        }
      }

      // Update the quota used
      const { error } = await supabase
        .from('company_service_entitlements')
        .update({ 
          quota_used: entitlement.quota_used + increment,
          updated_at: new Date().toISOString()
        })
        .eq('id', entitlement.id);

      if (error) {
        console.error('Error incrementing service usage:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in incrementServiceUsage:', error);
      return false;
    }
  }
};
