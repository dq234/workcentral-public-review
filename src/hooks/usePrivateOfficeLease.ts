import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface POCheckout {
  id: string;
  user_id: string;
  suite_id: string;
  location_id: string | null;
  term_months: number;
  start_date: string;
  deposit_amount: number;
  rent_amount: number;
  addons_amount: number;
  total_due: number;
  currency: string;
  status: string;
  idempotency_key: string;
  metadata: any;
  created_at: string;
  updated_at: string;
}

export interface POInvoice {
  id: string;
  checkout_id: string;
  user_id: string;
  status: string;
  amount_subtotal: number;
  amount_total: number;
  currency: string;
  provider: string | null;
  provider_reference: string | null;
  idempotency_key: string;
  line_items: any;
  issued_at: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface POPayment {
  id: string;
  invoice_id: string;
  provider: string;
  channel: string;
  status: string;
  provider_reference: string;
  raw: any;
  paid_at: string | null;
  created_at: string;
}

export interface OfficeLease {
  id: string;
  tenant_id: string | null;
  office_suite_id: string;
  start_date: string;
  end_date: string;
  monthly_rent: number;
  deposit_amount: number;
  payment_status: string;
  lease_status: string;
  created_at: string;
  updated_at: string;
  suite?: {
    suite_number: string;
    location_name: string;
    size_sqft: number;
    capacity: number;
  };
}

export const usePrivateOfficeLease = () => {
  const { user } = useAuth();
  const [leases, setLeases] = useState<OfficeLease[]>([]);
  const [invoices, setInvoices] = useState<POInvoice[]>([]);
  const [payments, setPayments] = useState<POPayment[]>([]);
  const [checkouts, setCheckouts] = useState<POCheckout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUserLeases = useCallback(async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch leases with suite details - use intermediate any to avoid deep instantiation
      const client: any = supabase;
      const leasesResult = await client
        .from('office_leases')
        .select('*')
        .eq('tenant_id', user.id)
        .order('created_at', { ascending: false });

      if (leasesResult.error) throw leasesResult.error;

      // Transform leases data
      const transformedLeases: OfficeLease[] = (leasesResult.data || []).map((lease: any) => ({
        ...lease,
        suite: lease.office_suites
      }));

      setLeases(transformedLeases);

      // Fetch invoices
      const { data: invoicesData, error: invoicesError } = await supabase
        .from('po_invoices')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (invoicesError) throw invoicesError;
      setInvoices(invoicesData || []);

      // Fetch payments for user's invoices
      if (invoicesData && invoicesData.length > 0) {
        const invoiceIds = invoicesData.map((inv: any) => inv.id);
        const { data: paymentsData, error: paymentsError } = await supabase
          .from('po_payments')
          .select('*')
          .in('invoice_id', invoiceIds)
          .order('created_at', { ascending: false });

        if (paymentsError) throw paymentsError;
        setPayments(paymentsData || []);
      }

      // Fetch checkouts
      const { data: checkoutsData, error: checkoutsError } = await supabase
        .from('po_lease_checkouts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (checkoutsError) throw checkoutsError;
      setCheckouts(checkoutsData || []);

    } catch (err) {
      console.error('Error fetching lease data:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch lease data';
      setError(errorMessage);
      toast.error('Failed to load lease information');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (user?.id) {
      fetchUserLeases();
    }
  }, [user?.id, fetchUserLeases]);

  const getActiveLeases = useCallback(() => {
    return leases.filter(lease => lease.lease_status === 'active');
  }, [leases]);

  const getPendingInvoices = useCallback(() => {
    return invoices.filter(inv => inv.status === 'issued');
  }, [invoices]);

  const getPaidInvoices = useCallback(() => {
    return invoices.filter(inv => inv.status === 'paid');
  }, [invoices]);

  const getLeaseById = useCallback((leaseId: string) => {
    return leases.find(lease => lease.id === leaseId);
  }, [leases]);

  return {
    leases,
    invoices,
    payments,
    checkouts,
    loading,
    error,
    refetch: fetchUserLeases,
    getActiveLeases,
    getPendingInvoices,
    getPaidInvoices,
    getLeaseById
  };
};
