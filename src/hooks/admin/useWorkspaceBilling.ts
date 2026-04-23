import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface BillingInvoice {
  id: string;
  invoice_number: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'overdue';
  invoice_date: string;
  due_date?: string;
  description?: string;
  line_items?: any[];
}

export interface BillingSubscription {
  id: string;
  plan_name: string;
  status: 'active' | 'cancelled' | 'past_due';
  current_period_start: string;
  current_period_end: string;
  amount: number;
  currency: string;
}

export const useWorkspaceBilling = (workspaceId?: string) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['workspace-billing', workspaceId],
    queryFn: async () => {
      if (!workspaceId) throw new Error('Workspace ID required');

      // Call admin operations edge function for billing data
      const { data, error } = await supabase.functions.invoke('admin-operations', {
        body: {
          operation: 'get_billing_data',
          workspaceId
        }
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error);

      return data.data;
      const { data: billingData, error: billingError } = await supabase
        .from('billing_history')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('invoice_date', { ascending: false })
        .limit(10);

      if (billingError) throw billingError;

      // Get current subscription (mock for now)
      const subscription = {
        id: '1',
        plan_name: 'Professional',
        status: 'active' as const,
        current_period_start: new Date().toISOString(),
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        amount: 125000,
        currency: 'NGN',
      };

      return {
        invoices: billingData || [],
        subscription,
        currentSpend: 125000,
        nextBillingDate: subscription.current_period_end,
      };
    },
    enabled: !!user && !!workspaceId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useBillingMetrics = (workspaceId?: string) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['billing-metrics', workspaceId],
    queryFn: async () => {
      if (!workspaceId) throw new Error('Workspace ID required');

      // Calculate metrics from billing data
      const { data: recentBilling, error } = await supabase
        .from('billing_history')
        .select('amount, invoice_date')
        .eq('workspace_id', workspaceId)
        .gte('invoice_date', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString())
        .order('invoice_date', { ascending: false });

      if (error) throw error;

      const totalSpend = recentBilling?.reduce((sum, bill) => sum + (bill.amount || 0), 0) || 0;
      const avgMonthlySpend = totalSpend / 3; // 3 months average

      return {
        totalSpend,
        avgMonthlySpend,
        invoiceCount: recentBilling?.length || 0,
        lastPaymentDate: recentBilling?.[0]?.invoice_date,
      };
    },
    enabled: !!user && !!workspaceId,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
};