import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface VOSubscriptionSummary {
  id: string;
  customerId: string;
  planName: string;
  planSlug: string;
  status: string;
  onboardingStatus: string;
  billingCycle: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  autoRenew: boolean;
  verificationStatus: string;
  activatedAt: string | null;
}

export interface VOInvoiceSummary {
  id: string;
  invoiceNumber: string;
  total: number;
  currency: string;
  status: string;
  paidAt: string | null;
  issuedAt: string | null;
}

export interface UnifiedSubscriptionData {
  type: 'vo' | 'platform' | null;
  vo: VOSubscriptionSummary | null;
  voInvoices: VOInvoiceSummary[];
  voInvoiceCount: number;
  loading: boolean;
  error: string | null;
}

export const useUnifiedSubscriptions = (): UnifiedSubscriptionData => {
  const [data, setData] = useState<UnifiedSubscriptionData>({
    type: null,
    vo: null,
    voInvoices: [],
    voInvoiceCount: 0,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setData(prev => ({ ...prev, loading: false }));
          return;
        }

        // Check for VO customer
        const { data: customer } = await supabase
          .from('vo_customers')
          .select('id')
          .eq('user_id', user.id)
          .single();

        if (!customer) {
          // No VO subscription
          setData(prev => ({ ...prev, type: 'platform', loading: false }));
          return;
        }

        // Get active VO subscription
        const { data: sub } = await supabase
          .from('vo_subscriptions')
          .select(`
            id, customer_id, status, onboarding_status, auto_renew,
            current_period_start, current_period_end, activated_at,
            verification_status,
            plan:vo_plans(name, slug),
            billing_cycle:vo_billing_cycles(name)
          `)
          .eq('customer_id', customer.id)
          .in('status', ['active', 'past_due', 'cancelled'])
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        if (!sub) {
          setData(prev => ({ ...prev, type: 'platform', loading: false }));
          return;
        }

        const plan = sub.plan as any;
        const cycle = sub.billing_cycle as any;

        // Get invoices
        const { data: invoices, count } = await supabase
          .from('vo_invoices')
          .select('id, invoice_number, total, currency, status, paid_at, issued_at', { count: 'exact' })
          .eq('subscription_id', sub.id)
          .order('created_at', { ascending: false })
          .limit(20);

        setData({
          type: 'vo',
          vo: {
            id: sub.id,
            customerId: sub.customer_id,
            planName: plan?.name || 'Virtual Office',
            planSlug: plan?.slug || 'unknown',
            status: sub.status,
            onboardingStatus: sub.onboarding_status || 'not_started',
            billingCycle: cycle?.name || 'monthly',
            currentPeriodStart: sub.current_period_start || '',
            currentPeriodEnd: sub.current_period_end || '',
            autoRenew: sub.auto_renew ?? false,
            verificationStatus: sub.verification_status as string || 'pending',
            activatedAt: sub.activated_at,
          },
          voInvoices: (invoices || []).map(inv => ({
            id: inv.id,
            invoiceNumber: inv.invoice_number || '',
            total: inv.total || 0,
            currency: inv.currency || 'NGN',
            status: inv.status || 'unknown',
            paidAt: inv.paid_at,
            issuedAt: inv.issued_at,
          })),
          voInvoiceCount: count || 0,
          loading: false,
          error: null,
        });
      } catch (err: any) {
        console.error('useUnifiedSubscriptions error:', err);
        setData(prev => ({ ...prev, loading: false, error: err.message }));
      }
    };

    load();
  }, []);

  return data;
};
