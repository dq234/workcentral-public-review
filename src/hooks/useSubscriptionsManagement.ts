import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface UnifiedSubscription {
  id: string;
  source: 'saas' | 'virtual_office' | 'recurring';
  customerName: string;
  customerEmail: string;
  planName: string;
  amount: number;
  status: string;
  billingCycle: string;
  nextRenewal: string | null;
  createdAt: string;
  metadata: Record<string, any>;
}

export interface SubscriptionSummary {
  total: number;
  active: number;
  cancelled: number;
  pastDue: number;
  trial: number;
  signups30d: number;
  cancellations30d: number;
  reactivations30d: number;
  mrr: number;
}

export const useSubscriptionsManagement = (statusFilter: string = 'all') => {
  const subscriptionsQuery = useQuery({
    queryKey: ['subscriptions-management', statusFilter],
    queryFn: async (): Promise<UnifiedSubscription[]> => {
      const results: UnifiedSubscription[] = [];

      // 1. SaaS subscriptions from user_subscriptions
      const { data: saasData } = await supabase
        .from('user_subscriptions')
        .select(`
          id, user_id, status, created_at, current_period_end,
          billing_plans(name, price, billing_period)
        `);

      for (const sub of saasData || []) {
        const plan = sub.billing_plans as any;
        const { data: profile } = await supabase
          .from('profiles')
          .select('first_name, last_name, email')
          .eq('id', sub.user_id)
          .maybeSingle();

        results.push({
          id: sub.id,
          source: 'saas',
          customerName: profile ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Unknown User' : 'Unknown User',
          customerEmail: profile?.email || '',
          planName: plan?.name || 'Unknown Plan',
          amount: plan?.price || 0,
          status: sub.status || 'active',
          billingCycle: plan?.billing_period || 'monthly',
          nextRenewal: sub.current_period_end,
          createdAt: sub.created_at,
          metadata: { user_id: sub.user_id },
        });
      }

      // 2. Virtual Office subscriptions
      const { data: voData } = await supabase
        .from('vo_subscriptions')
        .select(`
          id, customer_id, status, created_at, current_period_end,
          plan:vo_plans(name, slug)
        `);

      for (const sub of voData || []) {
        const plan = sub.plan as any;
        const { data: customer } = await supabase
          .from('vo_customers')
          .select('first_name, last_name, email')
          .eq('id', sub.customer_id)
          .maybeSingle();

        // Get latest invoice amount
        const { data: invoice } = await supabase
          .from('vo_invoices')
          .select('total')
          .eq('subscription_id', sub.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        results.push({
          id: sub.id,
          source: 'virtual_office',
          customerName: customer ? `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || 'Unknown Customer' : 'Unknown Customer',
          customerEmail: customer?.email || '',
          planName: plan?.name || 'VO Plan',
          amount: invoice?.total || 0,
          status: sub.status || 'active',
          billingCycle: 'monthly',
          nextRenewal: sub.current_period_end,
          createdAt: sub.created_at,
          metadata: { customer_id: sub.customer_id, plan_slug: plan?.slug },
        });
      }

      // 3. Recurring invoices as subscriptions
      const { data: recurringData } = await supabase
        .from('finance_recurring_invoices')
        .select('*');

      for (const rec of recurringData || []) {
        const { data: customer } = await supabase
          .from('finance_customers')
          .select('business_name, contact_person, email')
          .eq('id', rec.customer_id)
          .maybeSingle();

        results.push({
          id: rec.id,
          source: 'recurring',
          customerName: customer?.business_name || customer?.contact_person || 'Unknown',
          customerEmail: customer?.email || '',
          planName: rec.template_name || 'Recurring Invoice',
          amount: 0,
          status: rec.is_active ? 'active' : 'inactive',
          billingCycle: rec.frequency || 'monthly',
          nextRenewal: rec.next_invoice_date,
          createdAt: rec.created_at,
          metadata: { workspace_id: rec.workspace_id },
        });
      }

      // Apply status filter
      if (statusFilter !== 'all') {
        return results.filter(s => s.status === statusFilter);
      }

      return results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    refetchInterval: 60000,
  });

  const summaryQuery = useQuery({
    queryKey: ['subscriptions-summary'],
    queryFn: async (): Promise<SubscriptionSummary> => {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

      // SaaS
      const { data: saas } = await supabase.from('user_subscriptions').select('status, created_at');
      // VO
      const { data: vo } = await supabase.from('vo_subscriptions').select('status, created_at');

      const all = [
        ...(saas || []).map(s => ({ ...s, price: 0 })),
        ...(vo || []).map(s => ({ ...s, price: 0 })),
      ];

      const active = all.filter(s => s.status === 'active').length;
      const cancelled = all.filter(s => s.status === 'cancelled').length;
      const pastDue = all.filter(s => s.status === 'past_due').length;
      const trial = all.filter(s => s.status === 'trialing').length;
      const signups30d = all.filter(s => s.created_at >= thirtyDaysAgo).length;
      const cancellations30d = all.filter(s => s.status === 'cancelled' && s.created_at >= thirtyDaysAgo).length;

      return {
        total: all.length,
        active,
        cancelled,
        pastDue,
        trial,
        signups30d,
        cancellations30d,
        reactivations30d: 0,
        mrr: 0, // Will be computed from actual pricing data
      };
    },
    refetchInterval: 60000,
  });

  return {
    subscriptions: subscriptionsQuery.data || [],
    summary: summaryQuery.data,
    isLoading: subscriptionsQuery.isLoading,
    isSummaryLoading: summaryQuery.isLoading,
    error: subscriptionsQuery.error,
  };
};
