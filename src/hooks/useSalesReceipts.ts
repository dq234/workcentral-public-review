import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { toast } from 'sonner';

export interface SalesReceipt {
  id: string;
  workspace_id: string;
  customer_id: string | null;
  receipt_number: string | null;
  amount: number;
  payment_method: string;
  receipt_date: string;
  reference_number: string | null;
  notes: string | null;
  currency: string;
  status: string;
  created_at: string;
  updated_at: string;
  customer?: { name: string; email: string } | null;
}

export function useSalesReceipts() {
  const { activeWorkspaceId } = useTenantIsolation();
  const [receipts, setReceipts] = useState<SalesReceipt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReceipts = useCallback(async () => {
    if (!activeWorkspaceId) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('finance_sales_receipts' as any)
        .select('*, customer:finance_customers(name, email)')
        .eq('workspace_id', activeWorkspaceId)
        .order('receipt_date', { ascending: false });
      if (error) throw error;
      setReceipts((data as any[]) || []);
    } catch (err: any) {
      console.error('Failed to fetch sales receipts:', err);
      toast.error('Failed to load sales receipts');
    } finally {
      setIsLoading(false);
    }
  }, [activeWorkspaceId]);

  useEffect(() => { fetchReceipts(); }, [fetchReceipts]);

  const createReceipt = async (receipt: Partial<SalesReceipt>) => {
    if (!activeWorkspaceId) return;
    try {
      const { error } = await supabase
        .from('finance_sales_receipts' as any)
        .insert({
          workspace_id: activeWorkspaceId,
          customer_id: receipt.customer_id,
          amount: receipt.amount,
          payment_method: receipt.payment_method || 'cash',
          receipt_date: receipt.receipt_date || new Date().toISOString().split('T')[0],
          reference_number: receipt.reference_number,
          notes: receipt.notes,
          currency: receipt.currency || 'NGN',
          status: 'confirmed',
        } as any);
      if (error) throw error;
      toast.success('Sales receipt created');
      await fetchReceipts();
    } catch (err: any) {
      toast.error('Failed to create sales receipt');
      throw err;
    }
  };

  const voidReceipt = async (id: string) => {
    try {
      const { error } = await supabase
        .from('finance_sales_receipts' as any)
        .update({ status: 'void' } as any)
        .eq('id', id);
      if (error) throw error;
      toast.success('Receipt voided');
      await fetchReceipts();
    } catch (err: any) {
      toast.error('Failed to void receipt');
    }
  };

  const deleteReceipt = async (id: string) => {
    try {
      const { error } = await supabase
        .from('finance_sales_receipts' as any)
        .delete()
        .eq('id', id);
      if (error) throw error;
      toast.success('Receipt deleted');
      await fetchReceipts();
    } catch (err: any) {
      toast.error('Failed to delete receipt');
    }
  };

  return { receipts, isLoading, createReceipt, voidReceipt, deleteReceipt, refetch: fetchReceipts };
}
