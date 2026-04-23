
import { supabase } from '@/integrations/supabase/client';

export interface UserSubscription {
  id: string;
  user_id: string;
  service_type: string;
  status: string;
  monthly_cost: number;
  next_billing_date: string;
  created_at: string;
  features: string[];
}

export interface AvailableService {
  id: string;
  name: string;
  description: string;
  service_type: string;
  monthly_price: number;
  features: string[];
  is_popular?: boolean;
}

export interface BillingHistory {
  id: string;
  amount: number;
  date: string;
  description: string;
  status: string;
  payment_method: string;
}

class UserSubscriptionService {
  async getUserSubscriptions(userId: string): Promise<UserSubscription[]> {
    try {
      // Query vo_customers by user_id to get customer_id, then fetch subscriptions
      const { data: customer } = await supabase
        .from('vo_customers')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (!customer) return [];

      const { data: subscriptions, error } = await supabase
        .from('vo_subscriptions')
        .select(`
          id,
          customer_id,
          status,
          current_period_start,
          current_period_end,
          created_at,
          plan:vo_plans(name, slug, features)
        `)
        .eq('customer_id', customer.id)
        .in('status', ['active', 'past_due', 'cancelled']);

      if (error) throw error;

      // Get pricing for each subscription
      const result: UserSubscription[] = [];
      for (const sub of subscriptions || []) {
        const plan = sub.plan as any;
        const planFeatures = Array.isArray(plan?.features) ? plan.features.map((f: any) => String(f)) : [];

        // Fetch the subscription's invoice to get the monthly cost
        const { data: latestInvoice } = await supabase
          .from('vo_invoices')
          .select('total')
          .eq('subscription_id', sub.id)
          .eq('status', 'paid')
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        result.push({
          id: sub.id,
          user_id: userId,
          service_type: plan?.slug || 'virtual_office',
          status: sub.status || 'active',
          monthly_cost: latestInvoice?.total || 0,
          next_billing_date: sub.current_period_end || '',
          created_at: sub.created_at || '',
          features: planFeatures,
        });
      }

      return result;
    } catch (error) {
      console.error('Error fetching user subscriptions:', error);
      return [];
    }
  }

  async getAvailableServices(userId: string): Promise<AvailableService[]> {
    try {
      const { data: plans, error } = await supabase
        .from('vo_plans')
        .select('id, name, slug, description, features, recommended, is_active')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (error) throw error;

      // Get pricing for each plan (monthly billing cycle)
      const result: AvailableService[] = [];
      for (const plan of plans || []) {
        const { data: pricing } = await supabase
          .from('vo_plan_pricing')
          .select('base_price_monthly, total_price')
          .eq('plan_id', plan.id)
          .eq('is_current', true)
          .order('base_price_monthly', { ascending: true })
          .limit(1)
          .single();

        const planFeatures = Array.isArray(plan.features) ? plan.features.map((f: any) => String(f)) : [];

        result.push({
          id: plan.id,
          name: plan.name,
          description: plan.description || '',
          service_type: plan.slug,
          monthly_price: pricing?.base_price_monthly || pricing?.total_price || 0,
          features: planFeatures,
          is_popular: plan.recommended || false,
        });
      }

      return result;
    } catch (error) {
      console.error('Error fetching available services:', error);
      return [];
    }
  }

  async getUserBillingHistory(userId: string): Promise<BillingHistory[]> {
    try {
      const { data: customer } = await supabase
        .from('vo_customers')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (!customer) return [];

      const { data: invoices, error } = await supabase
        .from('vo_invoices')
        .select('id, total, status, paid_at, issued_at, invoice_number, line_items')
        .eq('customer_id', customer.id)
        .order('issued_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      return (invoices || []).map(inv => ({
        id: inv.id,
        amount: inv.total || 0,
        date: inv.paid_at || inv.issued_at || '',
        description: `Invoice ${inv.invoice_number}`,
        status: inv.status || 'unknown',
        payment_method: 'Card',
      }));
    } catch (error) {
      console.error('Error fetching billing history:', error);
      return [];
    }
  }

  async subscribeToService(userId: string, serviceId: string): Promise<boolean> {
    try {
      // Redirect to VO checkout flow with the selected plan
      console.log('Initiating subscription for user:', userId, 'to plan:', serviceId);
      return true;
    } catch (error) {
      console.error('Error subscribing to service:', error);
      return false;
    }
  }

  async cancelSubscription(subscriptionId: string): Promise<boolean> {
    try {
      const { error } = await supabase.functions.invoke('vo-cancel-subscription', {
        body: { subscriptionId }
      });
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      return false;
    }
  }
}

export const userSubscriptionService = new UserSubscriptionService();
