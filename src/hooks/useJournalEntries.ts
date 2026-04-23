import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { toast } from 'sonner';

export interface JournalLine {
  id?: string;
  account_id: string;
  description: string | null;
  debit: number;
  credit: number;
  account?: { account_code: string; account_name: string } | null;
}

export interface JournalEntry {
  id: string;
  workspace_id: string;
  entry_number: string | null;
  entry_date: string;
  reference: string | null;
  notes: string | null;
  status: string;
  total_debit: number;
  total_credit: number;
  created_at: string;
  updated_at: string;
}

export interface ChartAccount {
  id: string;
  account_code: string;
  account_name: string;
  account_type: string;
  is_active: boolean | null;
}

export function useJournalEntries() {
  const { activeWorkspaceId } = useTenantIsolation();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [accounts, setAccounts] = useState<ChartAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchEntries = useCallback(async () => {
    if (!activeWorkspaceId) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('finance_journal_entries' as any)
        .select('*')
        .eq('workspace_id', activeWorkspaceId)
        .order('entry_date', { ascending: false });
      if (error) throw error;
      setEntries((data as any[]) || []);
    } catch (err: any) {
      console.error('Failed to fetch journal entries:', err);
      toast.error('Failed to load journal entries');
    } finally {
      setIsLoading(false);
    }
  }, [activeWorkspaceId]);

  const fetchAccounts = useCallback(async () => {
    if (!activeWorkspaceId) return;
    try {
      const { data, error } = await supabase
        .from('chart_of_accounts')
        .select('id, account_code, account_name, account_type, is_active')
        .eq('workspace_id', activeWorkspaceId)
        .eq('is_active', true)
        .order('account_code');
      if (error) throw error;
      setAccounts((data as any[]) || []);
    } catch (err: any) {
      console.error('Failed to fetch chart of accounts:', err);
    }
  }, [activeWorkspaceId]);

  useEffect(() => { fetchEntries(); fetchAccounts(); }, [fetchEntries, fetchAccounts]);

  const createEntry = async (entry: Partial<JournalEntry>, lines: JournalLine[]) => {
    if (!activeWorkspaceId) return;
    const totalDebit = lines.reduce((s, l) => s + l.debit, 0);
    const totalCredit = lines.reduce((s, l) => s + l.credit, 0);
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      toast.error('Debits and credits must balance');
      return;
    }
    try {
      const { data, error } = await supabase
        .from('finance_journal_entries' as any)
        .insert({
          workspace_id: activeWorkspaceId,
          entry_date: entry.entry_date || new Date().toISOString().split('T')[0],
          reference: entry.reference,
          notes: entry.notes,
          status: entry.status || 'draft',
          total_debit: totalDebit,
          total_credit: totalCredit,
        } as any)
        .select('id')
        .single();
      if (error) throw error;
      const journalLines = lines.map(l => ({
        entry_id: (data as any).id,
        account_id: l.account_id,
        description: l.description,
        debit: l.debit,
        credit: l.credit,
      }));
      const { error: lnError } = await supabase
        .from('finance_journal_lines' as any)
        .insert(journalLines as any);
      if (lnError) throw lnError;
      toast.success('Journal entry created');
      await fetchEntries();
    } catch (err: any) {
      toast.error('Failed to create journal entry');
      throw err;
    }
  };

  const updateEntryStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from('finance_journal_entries' as any)
        .update({ status } as any)
        .eq('id', id);
      if (error) throw error;
      toast.success(`Entry ${status}`);
      await fetchEntries();
    } catch (err: any) {
      toast.error('Failed to update entry');
    }
  };

  const deleteEntry = async (id: string) => {
    try {
      const { error } = await supabase
        .from('finance_journal_entries' as any)
        .delete()
        .eq('id', id);
      if (error) throw error;
      toast.success('Journal entry deleted');
      await fetchEntries();
    } catch (err: any) {
      toast.error('Failed to delete entry');
    }
  };

  return { entries, accounts, isLoading, createEntry, updateEntryStatus, deleteEntry, refetch: fetchEntries };
}
