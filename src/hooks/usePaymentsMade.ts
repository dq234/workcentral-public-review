import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { toast } from 'sonner';

export interface PaymentMade {
  id: string;
  workspace_id: string;
  vendor_id: string | null;
  bill_id: string | null;
  payment_number: string | null;
  amount: number;
  payment_date: string;
  payment_method: string;
  reference_number: string | null;
  notes: string | null;
  currency: string;
  status: string;
  created_at: string;
  updated_at: string;
  vendor?: { company_name: string; contact_name: string } | null;
}

export function usePaymentsMade() {
  const { activeWorkspaceId } = useTenantIsolation();
  const [payments, setPayments] = useState<PaymentMade[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPayments = useCallback(async () => {
    if (!activeWorkspaceId) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('finance_payments_made' as any)
        .select('*, vendor:finance_vendors(vendor_name, contact_email)')
        .eq('workspace_id', activeWorkspaceId)
        .order('payment_date', { ascending: false });
      if (error) throw error;
      setPayments((data as any[]) || []);
    } catch (err: any) {
      console.error('Failed to fetch payments:', err);
      toast.error('Failed to load payments');
    } finally {
      setIsLoading(false);
    }
  }, [activeWorkspaceId]);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  const createPayment = async (payment: Partial<PaymentMade>) => {
    if (!activeWorkspaceId) return;
    try {
      const { error } = await supabase
        .from('finance_payments_made' as any)
        .insert({
          workspace_id: activeWorkspaceId,
          vendor_id: payment.vendor_id,
          bill_id: payment.bill_id,
          amount: payment.amount,
          payment_date: payment.payment_date || new Date().toISOString().split('T')[0],
          payment_method: payment.payment_method || 'bank_transfer',
          reference_number: payment.reference_number,
          notes: payment.notes,
          currency: payment.currency || 'NGN',
          status: 'completed',
        } as any);
      if (error) throw error;
      toast.success('Payment recorded');
      await fetchPayments();
    } catch (err: any) {
      toast.error('Failed to record payment');
      throw err;
    }
  };

  const voidPayment = async (id: string) => {
    try {
      const { error } = await supabase
        .from('finance_payments_made' as any)
        .update({ status: 'void' } as any)
        .eq('id', id);
      if (error) throw error;
      toast.success('Payment voided');
      await fetchPayments();
    } catch (err: any) {
      toast.error('Failed to void payment');
    }
  };

  return { payments, isLoading, createPayment, voidPayment, refetch: fetchPayments };
}
