import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { toast } from 'sonner';

export interface BankTransaction {
  id: string;
  amount: number;
  description: string | null;
  transaction_date: string;
  transaction_type: string;
  reference: string | null;
  reconciliation_status: string | null;
  bank_account_id: string | null;
}

export interface ReconciliationMatch {
  id: string;
  workspace_id: string;
  bank_transaction_id: string | null;
  matched_entity_type: string;
  matched_entity_id: string;
  match_amount: number;
  match_status: string;
  matched_by: string | null;
  matched_at: string | null;
  notes: string | null;
  created_at: string;
}

export function useBankReconciliation() {
  const { activeWorkspaceId } = useTenantIsolation();
  const [transactions, setTransactions] = useState<BankTransaction[]>([]);
  const [matches, setMatches] = useState<ReconciliationMatch[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    if (!activeWorkspaceId) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('bank_transactions')
        .select('id, amount, description, transaction_date, transaction_type, reference, reconciliation_status, bank_account_id')
        .order('transaction_date', { ascending: false });
      if (error) throw error;
      setTransactions((data as any[]) || []);
    } catch (err: any) {
      console.error('Failed to fetch bank transactions:', err);
      toast.error('Failed to load bank transactions');
    } finally {
      setIsLoading(false);
    }
  }, [activeWorkspaceId]);

  const fetchMatches = useCallback(async () => {
    if (!activeWorkspaceId) return;
    try {
      const { data, error } = await supabase
        .from('finance_bank_reconciliations' as any)
        .select('*')
        .eq('workspace_id', activeWorkspaceId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setMatches((data as any[]) || []);
    } catch (err: any) {
      console.error('Failed to fetch reconciliations:', err);
    }
  }, [activeWorkspaceId]);

  useEffect(() => { fetchTransactions(); fetchMatches(); }, [fetchTransactions, fetchMatches]);

  const createMatch = async (match: Partial<ReconciliationMatch>) => {
    if (!activeWorkspaceId) return;
    try {
      const { error } = await supabase
        .from('finance_bank_reconciliations' as any)
        .insert({
          workspace_id: activeWorkspaceId,
          bank_transaction_id: match.bank_transaction_id,
          matched_entity_type: match.matched_entity_type,
          matched_entity_id: match.matched_entity_id,
          match_amount: match.match_amount,
          match_status: 'confirmed',
          matched_at: new Date().toISOString(),
          notes: match.notes,
        } as any);
      if (error) throw error;

      // Update bank transaction reconciliation status
      if (match.bank_transaction_id) {
        await supabase
          .from('bank_transactions')
          .update({ reconciliation_status: 'reconciled' } as any)
          .eq('id', match.bank_transaction_id);
      }

      toast.success('Transaction reconciled');
      await fetchTransactions();
      await fetchMatches();
    } catch (err: any) {
      toast.error('Failed to reconcile transaction');
      throw err;
    }
  };

  const unreconciledCount = transactions.filter(
    t => !t.reconciliation_status || t.reconciliation_status === 'unreconciled'
  ).length;

  return { transactions, matches, isLoading, createMatch, unreconciledCount, refetch: () => { fetchTransactions(); fetchMatches(); } };
}
