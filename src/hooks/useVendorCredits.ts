import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { toast } from 'sonner';

export interface VendorCredit {
  id: string;
  workspace_id: string;
  vendor_id: string | null;
  credit_number: string | null;
  amount: number;
  balance_remaining: number;
  credit_date: string;
  reason: string | null;
  reference_number: string | null;
  notes: string | null;
  currency: string;
  status: string;
  created_at: string;
  updated_at: string;
  vendor?: { vendor_name: string; contact_email: string } | null;
}

export function useVendorCredits() {
  const { activeWorkspaceId } = useTenantIsolation();
  const [credits, setCredits] = useState<VendorCredit[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCredits = useCallback(async () => {
    if (!activeWorkspaceId) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('finance_vendor_credits' as any)
        .select('*, vendor:finance_vendors(vendor_name, contact_email)')
        .eq('workspace_id', activeWorkspaceId)
        .order('credit_date', { ascending: false });
      if (error) throw error;
      setCredits((data as any[]) || []);
    } catch (err: any) {
      console.error('Failed to fetch vendor credits:', err);
      toast.error('Failed to load vendor credits');
    } finally {
      setIsLoading(false);
    }
  }, [activeWorkspaceId]);

  useEffect(() => { fetchCredits(); }, [fetchCredits]);

  const createCredit = async (credit: Partial<VendorCredit>) => {
    if (!activeWorkspaceId) return;
    try {
      const { error } = await supabase
        .from('finance_vendor_credits' as any)
        .insert({
          workspace_id: activeWorkspaceId,
          vendor_id: credit.vendor_id,
          amount: credit.amount,
          balance_remaining: credit.amount,
          credit_date: credit.credit_date || new Date().toISOString().split('T')[0],
          reason: credit.reason,
          reference_number: credit.reference_number,
          notes: credit.notes,
          currency: credit.currency || 'NGN',
          status: 'open',
        } as any);
      if (error) throw error;
      toast.success('Vendor credit created');
      await fetchCredits();
    } catch (err: any) {
      toast.error('Failed to create vendor credit');
      throw err;
    }
  };

  const updateCredit = async (id: string, updates: Partial<VendorCredit>) => {
    try {
      const { error } = await supabase
        .from('finance_vendor_credits' as any)
        .update(updates as any)
        .eq('id', id);
      if (error) throw error;
      toast.success('Vendor credit updated');
      await fetchCredits();
    } catch (err: any) {
      toast.error('Failed to update vendor credit');
    }
  };

  const deleteCredit = async (id: string) => {
    try {
      const { error } = await supabase
        .from('finance_vendor_credits' as any)
        .delete()
        .eq('id', id);
      if (error) throw error;
      toast.success('Vendor credit deleted');
      await fetchCredits();
    } catch (err: any) {
      toast.error('Failed to delete vendor credit');
    }
  };

  return { credits, isLoading, createCredit, updateCredit, deleteCredit, refetch: fetchCredits };
}
