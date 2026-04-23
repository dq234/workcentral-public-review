import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { CanonicalInvoice, CanonicalInvoiceSummary, InvoiceSource } from '@/types/canonicalInvoice';

interface UseCanonicalInvoicesOptions {
  source?: InvoiceSource;
  status?: string;
  limit?: number;
}

export function useCanonicalInvoices(options: UseCanonicalInvoicesOptions = {}) {
  const { source, status, limit = 100 } = options;

  const invoicesQuery = useQuery({
    queryKey: ['canonical-invoices', source, status, limit],
    queryFn: async (): Promise<CanonicalInvoice[]> => {
      let query = supabase
        .from('v_all_invoices_canonical' as any)
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (source) {
        query = query.eq('invoice_source', source);
      }
      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as unknown as CanonicalInvoice[];
    },
  });

  const summaryQuery = useQuery({
    queryKey: ['canonical-invoice-summary'],
    queryFn: async (): Promise<CanonicalInvoiceSummary> => {
      const { data, error } = await supabase.rpc('rpc_canonical_invoice_summary' as any);
      if (error) throw error;
      return data as unknown as CanonicalInvoiceSummary;
    },
  });

  return {
    invoices: invoicesQuery.data || [],
    summary: summaryQuery.data || null,
    loading: invoicesQuery.isLoading,
    summaryLoading: summaryQuery.isLoading,
    error: invoicesQuery.error?.message || null,
    refetch: invoicesQuery.refetch,
  };
}
