import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { toast } from 'sonner';

export interface RetainerInvoice {
  id: string;
  workspace_id: string;
  customer_id: string | null;
  retainer_number: string | null;
  amount: number;
  balance_remaining: number;
  status: string;
  issue_date: string;
  notes: string | null;
  currency: string;
  created_at: string;
  updated_at: string;
  customer?: { name: string; email: string } | null;
}

export function useRetainerInvoices() {
  const { activeWorkspaceId } = useTenantIsolation();
  const [retainers, setRetainers] = useState<RetainerInvoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRetainers = useCallback(async () => {
    if (!activeWorkspaceId) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('finance_retainer_invoices' as any)
        .select('*, customer:finance_customers(name, email)')
        .eq('workspace_id', activeWorkspaceId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setRetainers((data as any[]) || []);
    } catch (err: any) {
      console.error('Failed to fetch retainers:', err);
      toast.error('Failed to load retainer invoices');
    } finally {
      setIsLoading(false);
    }
  }, [activeWorkspaceId]);

  useEffect(() => { fetchRetainers(); }, [fetchRetainers]);

  const createRetainer = async (retainer: Partial<RetainerInvoice>) => {
    if (!activeWorkspaceId) return;
    try {
      const { error } = await supabase
        .from('finance_retainer_invoices' as any)
        .insert({
          workspace_id: activeWorkspaceId,
          customer_id: retainer.customer_id,
          amount: retainer.amount,
          balance_remaining: retainer.amount,
          status: retainer.status || 'draft',
          issue_date: retainer.issue_date || new Date().toISOString().split('T')[0],
          notes: retainer.notes,
          currency: retainer.currency || 'NGN',
        } as any);
      if (error) throw error;
      toast.success('Retainer invoice created');
      await fetchRetainers();
    } catch (err: any) {
      toast.error('Failed to create retainer invoice');
      throw err;
    }
  };

  const updateRetainer = async (id: string, updates: Partial<RetainerInvoice>) => {
    try {
      const { error } = await supabase
        .from('finance_retainer_invoices' as any)
        .update(updates as any)
        .eq('id', id);
      if (error) throw error;
      toast.success('Retainer updated');
      await fetchRetainers();
    } catch (err: any) {
      toast.error('Failed to update retainer');
    }
  };

  const deleteRetainer = async (id: string) => {
    try {
      const { error } = await supabase
        .from('finance_retainer_invoices' as any)
        .delete()
        .eq('id', id);
      if (error) throw error;
      toast.success('Retainer deleted');
      await fetchRetainers();
    } catch (err: any) {
      toast.error('Failed to delete retainer');
    }
  };

  return { retainers, isLoading, createRetainer, updateRetainer, deleteRetainer, refetch: fetchRetainers };
}
