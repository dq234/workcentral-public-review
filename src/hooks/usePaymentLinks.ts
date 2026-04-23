import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

export interface PaymentLink {
  id: string;
  amount: number;
  currency: string;
  status: string;
  payment_url: string | null;
  payment_method: string | null;
  created_at: string;
  customer_name?: string;
}

export function usePaymentLinks() {
  const { activeWorkspaceId } = useTenantIsolation();

  const { data: links = [], isLoading } = useQuery({
    queryKey: ['payment_links', activeWorkspaceId],
    enabled: !!activeWorkspaceId,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('payment_transactions')
        .select('id, amount, currency, status, payment_url, payment_method, created_at')
        .eq('workspace_id', activeWorkspaceId!)
        .not('payment_url', 'is', null)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as PaymentLink[];
    },
  });

  return { links, isLoading };
}
