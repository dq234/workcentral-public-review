import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { toast } from 'sonner';

export interface SalesReturn {
  id: string;
  return_number: string | null;
  customer_id: string | null;
  invoice_id: string | null;
  amount: number;
  reason: string | null;
  return_date: string;
  status: string;
  notes: string | null;
  currency: string;
  created_by: string | null;
  workspace_id: string;
  created_at: string;
  updated_at: string;
}

export function useSalesReturns() {
  const { activeWorkspaceId } = useTenantIsolation();
  const qc = useQueryClient();
  const qk = ['finance_sales_returns', activeWorkspaceId];

  const { data: returns = [], isLoading } = useQuery({
    queryKey: qk,
    enabled: !!activeWorkspaceId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('finance_sales_returns' as any)
        .select('*')
        .eq('workspace_id', activeWorkspaceId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as unknown as SalesReturn[];
    },
  });

  const create = useMutation({
    mutationFn: async (input: Partial<SalesReturn>) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from('finance_sales_returns' as any).insert({
        ...input,
        workspace_id: activeWorkspaceId,
        created_by: user?.id,
      } as any);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: qk }); toast.success('Sales return created'); },
    onError: (e: any) => toast.error(e.message),
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from('finance_sales_returns' as any).update({ status } as any).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: qk }); toast.success('Status updated'); },
    onError: (e: any) => toast.error(e.message),
  });

  return { returns, isLoading, create, updateStatus };
}
