import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface PaymentReceived {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  customer_email: string;
  customer_name: string | null;
  payment_gateway: string;
  status: string;
  payment_context: string;
  created_at: string;
  verified_at: string | null;
}

export function usePaymentsReceived() {
  const [payments, setPayments] = useState<PaymentReceived[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPayments = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('payment_transactions')
        .select('id, reference, amount, currency, customer_email, customer_name, payment_gateway, status, payment_context, created_at, verified_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setPayments(data || []);
    } catch (err: any) {
      console.error('Failed to fetch payments received:', err);
      toast.error('Failed to load payments');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  return { payments, isLoading, refetch: fetchPayments };
}
