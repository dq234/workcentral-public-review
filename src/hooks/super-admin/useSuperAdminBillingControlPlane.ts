import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

// ============================================
// Types
// ============================================

export interface BillingPlan {
  id: string;
  name: string;
  description: string | null;
  base_price: number;
  price_per_seat: number;
  billing_period: string;
  included_seats: number | null;
  max_seats: number | null;
  features: any;
  is_active: boolean | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface CompanySubscription {
  id: string;
  company_id: string;
  plan_id: string;
  status: string;
  seats_purchased: number;
  seats_used: number;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  created_at: string | null;
  updated_at: string | null;
  company?: { name: string };
  plan?: BillingPlan;
}

export interface BillingInvoice {
  id: string;
  company_id: string | null;
  workspace_id: string | null;
  subscription_id: string | null;
  invoice_number: string | null;
  external_reference: string | null;
  currency: string;
  subtotal: number;
  tax: number;
  total: number;
  status: string;
  issued_at: string | null;
  due_at: string | null;
  paid_at: string | null;
  payment_transaction_id: string | null;
  created_at: string;
  updated_at: string;
  metadata: any;
  company_name?: string;
}

export interface PaymentTransaction {
  id: string;
  reference: string;
  customer_email: string;
  customer_name: string | null;
  amount: number;
  currency: string;
  status: string;
  payment_gateway: string;
  created_at: string;
  updated_at: string;
  verification_details: any;
  billing_cycle: string | null;
}

export interface DunningEntry {
  transaction_id: string;
  reference: string;
  customer_email: string;
  customer_name: string | null;
  amount: number;
  currency: string;
  status: string;
  payment_gateway: string;
  created_at: string;
  updated_at: string;
  verification_details: any;
  dunning_status: string;
}

export interface SaaSMetrics {
  subscription_id: string;
  company_id: string;
  plan_id: string;
  status: string;
  seats_purchased: number;
  seats_used: number;
  current_period_start: string;
  current_period_end: string;
  company_name: string | null;
  plan_name: string | null;
  billing_period: string;
  subscription_amount: number;
  currency: string;
  mrr: number;
  arr: number;
}

export interface BillingEvent {
  id: string;
  company_id: string | null;
  workspace_id: string | null;
  subscription_id: string | null;
  invoice_id: string | null;
  payment_transaction_id: string | null;
  event_type: string;
  event_status: string;
  amount: number | null;
  currency: string;
  occurred_at: string;
  actor_user_id: string | null;
  correlation_id: string | null;
  metadata: any;
}

// ============================================
// Hooks
// ============================================

/**
 * Fetch all billing plans (company subscription plans)
 */
export const useBillingPlans = () => {
  return useQuery({
    queryKey: ['super-admin-billing-plans'],
    queryFn: async (): Promise<BillingPlan[]> => {
      const { data, error } = await supabase
        .from('company_subscription_plans')
        .select('*')
        .order('base_price', { ascending: true });

      if (error) {
        console.error('Error fetching billing plans:', error);
        throw error;
      }
      return data || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Fetch all company subscriptions with company and plan info
 */
export const useCompanySubscriptions = () => {
  return useQuery({
    queryKey: ['super-admin-company-subscriptions'],
    queryFn: async (): Promise<CompanySubscription[]> => {
      const { data, error } = await supabase
        .from('company_subscriptions')
        .select(`
          *,
          company:companies!company_subscriptions_company_id_fkey(name),
          plan:company_subscription_plans!company_subscriptions_plan_id_fkey(*)
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching company subscriptions:', error);
        throw error;
      }
      return (data || []).map(sub => ({
        ...sub,
        company: sub.company as unknown as { name: string } | undefined,
        plan: sub.plan as unknown as BillingPlan | undefined,
      }));
    },
    staleTime: 2 * 60 * 1000,
  });
};

/**
 * Fetch canonical invoices
 */
export const useBillingInvoices = () => {
  return useQuery({
    queryKey: ['super-admin-billing-invoices'],
    queryFn: async (): Promise<BillingInvoice[]> => {
      const { data, error } = await supabase
        .from('invoices_canonical')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500);

      if (error) {
        console.error('Error fetching billing invoices:', error);
        throw error;
      }
      return data || [];
    },
    staleTime: 2 * 60 * 1000,
  });
};

/**
 * Fetch payment transactions
 */
export const usePaymentTransactions = () => {
  return useQuery({
    queryKey: ['super-admin-payment-transactions'],
    queryFn: async (): Promise<PaymentTransaction[]> => {
      const { data, error } = await supabase
        .from('payment_transactions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500);

      if (error) {
        console.error('Error fetching payment transactions:', error);
        throw error;
      }
      return data || [];
    },
    staleTime: 2 * 60 * 1000,
  });
};

/**
 * Fetch dunning queue (failed/pending payments)
 */
export const useDunningQueue = () => {
  return useQuery({
    queryKey: ['super-admin-dunning-queue'],
    queryFn: async (): Promise<DunningEntry[]> => {
      const { data, error } = await supabase
        .from('billing_dunning_queue')
        .select('*')
        .limit(200);

      if (error) {
        console.error('Error fetching dunning queue:', error);
        throw error;
      }
      return data || [];
    },
    staleTime: 1 * 60 * 1000,
  });
};

/**
 * Fetch SaaS metrics (MRR/ARR from view)
 */
export const useSaaSMetrics = () => {
  return useQuery({
    queryKey: ['super-admin-saas-metrics'],
    queryFn: async (): Promise<SaaSMetrics[]> => {
      const { data, error } = await supabase
        .from('saas_mrr_arr')
        .select('*');

      if (error) {
        console.error('Error fetching SaaS metrics:', error);
        throw error;
      }
      return data || [];
    },
    staleTime: 2 * 60 * 1000,
  });
};

/**
 * Aggregated SaaS metrics summary
 */
export const useSaaSMetricsSummary = () => {
  const { data: metrics, ...rest } = useSaaSMetrics();

  const summary = {
    totalMRR: metrics?.reduce((sum, m) => sum + (m.mrr || 0), 0) || 0,
    totalARR: metrics?.reduce((sum, m) => sum + (m.arr || 0), 0) || 0,
    activeSubscriptions: metrics?.filter(m => m.status === 'active').length || 0,
    trialSubscriptions: metrics?.filter(m => m.status === 'trial').length || 0,
    atRiskSubscriptions: metrics?.filter(m => ['past_due', 'grace'].includes(m.status)).length || 0,
    totalSeats: metrics?.reduce((sum, m) => sum + (m.seats_purchased || 0), 0) || 0,
    usedSeats: metrics?.reduce((sum, m) => sum + (m.seats_used || 0), 0) || 0,
  };

  return { data: summary, metrics, ...rest };
};

/**
 * Fetch billing events for audit
 */
export const useBillingEvents = (limit = 100) => {
  return useQuery({
    queryKey: ['super-admin-billing-events', limit],
    queryFn: async (): Promise<BillingEvent[]> => {
      const { data, error } = await supabase
        .from('billing_events')
        .select('*')
        .order('occurred_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching billing events:', error);
        throw error;
      }
      return data || [];
    },
    staleTime: 1 * 60 * 1000,
  });
};

// ============================================
// Mutations (Super Admin Actions)
// ============================================

/**
 * Update subscription status with billing event logging
 */
export const useUpdateSubscriptionStatus = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ 
      subscriptionId, 
      newStatus, 
      reason 
    }: { 
      subscriptionId: string; 
      newStatus: string; 
      reason?: string;
    }) => {
      // Get current subscription to log the change
      const { data: current, error: fetchError } = await supabase
        .from('company_subscriptions')
        .select('status, company_id')
        .eq('id', subscriptionId)
        .single();

      if (fetchError) throw fetchError;

      // Update subscription status
      const { error: updateError } = await supabase
        .from('company_subscriptions')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', subscriptionId);

      if (updateError) throw updateError;

      // Log billing event
      const { error: eventError } = await supabase
        .from('billing_events')
        .insert({
          company_id: current.company_id,
          subscription_id: subscriptionId,
          event_type: 'subscription_status_changed',
          event_status: 'success',
          actor_user_id: user?.id,
          metadata: {
            old_status: current.status,
            new_status: newStatus,
            reason: reason || null,
          },
        });

      if (eventError) {
        console.error('Failed to log billing event:', eventError);
        // Don't throw - the main operation succeeded
      }

      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['super-admin-company-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['super-admin-saas-metrics'] });
      queryClient.invalidateQueries({ queryKey: ['super-admin-billing-events'] });
    },
  });
};

/**
 * Void an invoice with billing event logging
 */
export const useVoidInvoice = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ 
      invoiceId, 
      reason 
    }: { 
      invoiceId: string; 
      reason?: string;
    }) => {
      // Get current invoice
      const { data: current, error: fetchError } = await supabase
        .from('billing_invoices')
        .select('status, company_id')
        .eq('id', invoiceId)
        .single();

      if (fetchError) throw fetchError;

      // Update invoice status to void
      const { error: updateError } = await supabase
        .from('billing_invoices')
        .update({ 
          status: 'void', 
          updated_at: new Date().toISOString(),
          updated_by: user?.id,
        })
        .eq('id', invoiceId);

      if (updateError) throw updateError;

      // Log billing event
      const { error: eventError } = await supabase
        .from('billing_events')
        .insert({
          company_id: current.company_id,
          invoice_id: invoiceId,
          event_type: 'invoice_voided',
          event_status: 'success',
          actor_user_id: user?.id,
          metadata: {
            old_status: current.status,
            reason: reason || null,
          },
        });

      if (eventError) {
        console.error('Failed to log billing event:', eventError);
      }

      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['super-admin-billing-invoices'] });
      queryClient.invalidateQueries({ queryKey: ['super-admin-billing-events'] });
    },
  });
};

// ============================================
// Combined Control Plane Hook
// ============================================

export const useSuperAdminBillingControlPlane = () => {
  const plans = useBillingPlans();
  const subscriptions = useCompanySubscriptions();
  const invoices = useBillingInvoices();
  const payments = usePaymentTransactions();
  const dunning = useDunningQueue();
  const saasMetrics = useSaaSMetricsSummary();
  const billingEvents = useBillingEvents();

  const updateSubscriptionStatus = useUpdateSubscriptionStatus();
  const voidInvoice = useVoidInvoice();

  const isLoading = 
    plans.isLoading || 
    subscriptions.isLoading || 
    invoices.isLoading || 
    payments.isLoading || 
    dunning.isLoading || 
    saasMetrics.isLoading;

  const hasError = 
    plans.isError || 
    subscriptions.isError || 
    invoices.isError || 
    payments.isError || 
    dunning.isError || 
    saasMetrics.isError;

  return {
    // Data
    plans: plans.data || [],
    subscriptions: subscriptions.data || [],
    invoices: invoices.data || [],
    payments: payments.data || [],
    dunningQueue: dunning.data || [],
    saasMetrics: saasMetrics.data,
    saasMetricsDetails: saasMetrics.metrics || [],
    billingEvents: billingEvents.data || [],
    
    // Loading/Error states
    isLoading,
    hasError,
    
    // Mutations
    updateSubscriptionStatus: updateSubscriptionStatus.mutateAsync,
    voidInvoice: voidInvoice.mutateAsync,
    
    // Mutation states
    isUpdatingStatus: updateSubscriptionStatus.isPending,
    isVoidingInvoice: voidInvoice.isPending,
    
    // Refetch functions
    refetchAll: () => {
      plans.refetch();
      subscriptions.refetch();
      invoices.refetch();
      payments.refetch();
      dunning.refetch();
      saasMetrics.refetch();
      billingEvents.refetch();
    },
  };
};
