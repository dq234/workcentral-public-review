import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { toast } from 'sonner';

export interface PurchaseReceive {
  id: string;
  receive_number: string | null;
  po_id: string | null;
  vendor_id: string | null;
  receive_date: string;
  status: string;
  notes: string | null;
  workspace_id: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export function usePurchaseReceives() {
  const { activeWorkspaceId } = useTenantIsolation();
  const qc = useQueryClient();
  const qk = ['finance_purchase_receives', activeWorkspaceId];

  const { data: receives = [], isLoading } = useQuery({
    queryKey: qk,
    enabled: !!activeWorkspaceId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('finance_purchase_receives' as any)
        .select('*')
        .eq('workspace_id', activeWorkspaceId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as unknown as PurchaseReceive[];
    },
  });

  const create = useMutation({
    mutationFn: async (input: Partial<PurchaseReceive>) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from('finance_purchase_receives' as any).insert({
        ...input,
        workspace_id: activeWorkspaceId,
        created_by: user?.id,
      } as any);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: qk }); toast.success('Goods receipt created'); },
    onError: (e: any) => toast.error(e.message),
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from('finance_purchase_receives' as any).update({ status } as any).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: qk }); toast.success('Status updated'); },
    onError: (e: any) => toast.error(e.message),
  });

  return { receives, isLoading, create, updateStatus };
}
