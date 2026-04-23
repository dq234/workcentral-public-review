import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { toast } from 'sonner';

export interface Bill {
  id: string;
  workspace_id: string;
  vendor_id: string | null;
  bill_number: string;
  reference_number: string | null;
  order_number: string | null;
  bill_date: string;
  due_date: string | null;
  status: string;
  currency: string;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  amount_paid: number;
  balance_due: number;
  notes: string | null;
  terms: string | null;
  created_at: string | null;
  updated_at: string | null;
  vendor?: { vendor_name: string; contact_email: string | null } | null;
}

export interface BillItem {
  id?: string;
  description: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  account_id?: string | null;
}

export interface BillFormData {
  vendor_id?: string | null;
  reference_number?: string;
  order_number?: string;
  bill_date: string;
  due_date?: string;
  status?: string;
  currency?: string;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  notes?: string;
  terms?: string;
  items: BillItem[];
}

export function useBills() {
  const { activeWorkspaceId } = useTenantIsolation();
  const queryClient = useQueryClient();

  const billsQuery = useQuery({
    queryKey: ['finance-bills', activeWorkspaceId],
    queryFn: async () => {
      if (!activeWorkspaceId) return [];
      const { data, error } = await supabase
        .from('finance_bills' as any)
        .select('*, vendor:finance_vendors(vendor_name, contact_email)')
        .eq('workspace_id', activeWorkspaceId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data as any[]) as Bill[];
    },
    enabled: !!activeWorkspaceId,
  });

  const createBill = useMutation({
    mutationFn: async (form: BillFormData) => {
      if (!activeWorkspaceId) throw new Error('No workspace');
      const { items, ...billData } = form;
      const { data: bill, error } = await supabase
        .from('finance_bills' as any)
        .insert({ ...billData, workspace_id: activeWorkspaceId, bill_number: '' })
        .select()
        .single();
      if (error) throw error;
      const b = bill as any;
      if (items.length > 0) {
        const { error: itemsError } = await supabase
          .from('finance_bill_items' as any)
          .insert(items.map((item, i) => ({
            bill_id: b.id,
            description: item.description,
            quantity: item.quantity,
            unit_price: item.unit_price,
            tax_rate: item.tax_rate,
            account_id: item.account_id || null,
            sort_order: i,
          })));
        if (itemsError) throw itemsError;
      }
      return b;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['finance-bills'] });
      toast.success('Bill created');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateBillStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from('finance_bills' as any)
        .update({ status })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['finance-bills'] });
      toast.success('Bill updated');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteBill = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('finance_bills' as any).delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['finance-bills'] });
      toast.success('Bill deleted');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return {
    bills: billsQuery.data ?? [],
    isLoading: billsQuery.isLoading,
    error: billsQuery.error,
    createBill,
    updateBillStatus,
    deleteBill,
  };
}
