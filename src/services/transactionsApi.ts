
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

export interface Transaction {
  id: string;
  transaction_number: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  transaction_date: string;
  status: 'pending' | 'completed' | 'cancelled';
  reference_number?: string;
  notes?: string;
  user_id: string;
  workspace_id?: string;
  created_at: string;
  updated_at: string;
}

export const useTransactionsAPI = () => {
  const { activeWorkspaceId } = useTenantIsolation();

  const fetchTransactions = async (): Promise<Transaction[]> => {
    let query = supabase
      .from('transactions')
      .select('*');

    if (activeWorkspaceId) {
      query = query.eq('workspace_id', activeWorkspaceId);
    }

    query = query.order('transaction_date', { ascending: false });

    const { data, error } = await query;
    if (error) throw error;
    
    // Map the database fields to our Transaction interface
    return (data || []).map(item => ({
      id: item.id,
      transaction_number: `TXN-${item.id.slice(-8)}`,
      type: item.type === 'sale' || item.type === 'purchase' ? 
        (item.type === 'sale' ? 'income' : 'expense') : 'expense' as 'income' | 'expense',
      category: 'general',
      amount: item.amount,
      description: item.description,
      transaction_date: item.transaction_date || item.created_at,
      status: item.payment_status === 'completed' ? 'completed' : 
              item.payment_status === 'pending' ? 'pending' : 
              item.payment_status === 'cancelled' ? 'cancelled' : 'pending' as 'pending' | 'completed' | 'cancelled',
      reference_number: item.reference_number,
      notes: item.description,
      user_id: item.created_by || '',
      created_at: item.created_at,
      updated_at: item.updated_at,
      workspace_id: item.workspace_id
    }));
  };

  const addTransaction = async (transactionData: Omit<Transaction, 'id' | 'created_at' | 'updated_at' | 'user_id' | 'transaction_number'>): Promise<Transaction> => {
    const transactionNumber = `TXN-${Date.now().toString().slice(-8)}`;
    
    // Map our interface types to database types
    const dbType = transactionData.type === 'income' ? 'sale' : 'purchase';
    const dbStatus = transactionData.status === 'completed' ? 'completed' : 
                     transactionData.status === 'cancelled' ? 'cancelled' : 'pending';
    
    const { data, error } = await supabase
      .from('transactions')
      .insert({
        amount: transactionData.amount,
        description: transactionData.description,
        transaction_date: transactionData.transaction_date,
        reference_number: transactionData.reference_number,
        workspace_id: activeWorkspaceId,
        type: dbType,
        payment_status: dbStatus
      })
      .select()
      .single();

    if (error) throw error;
    
    return {
      id: data.id,
      transaction_number: transactionNumber,
      type: transactionData.type,
      category: transactionData.category,
      amount: data.amount,
      description: data.description,
      transaction_date: data.transaction_date,
      status: transactionData.status,
      reference_number: data.reference_number,
      notes: transactionData.notes,
      user_id: data.created_by || '',
      created_at: data.created_at,
      updated_at: data.updated_at,
      workspace_id: data.workspace_id
    };
  };

  const updateTransaction = async (transaction: Transaction): Promise<Transaction> => {
    // Map our interface types to database types
    const dbType = transaction.type === 'income' ? 'sale' : 'purchase';
    const dbStatus = transaction.status === 'completed' ? 'completed' : 
                     transaction.status === 'cancelled' ? 'cancelled' : 'pending';

    const { data, error } = await supabase
      .from('transactions')
      .update({
        amount: transaction.amount,
        description: transaction.description,
        transaction_date: transaction.transaction_date,
        reference_number: transaction.reference_number,
        updated_at: new Date().toISOString(),
        type: dbType,
        payment_status: dbStatus
      })
      .eq('id', transaction.id)
      .select()
      .single();

    if (error) throw error;
    
    return {
      ...transaction,
      updated_at: data.updated_at
    };
  };

  const deleteTransaction = async (transactionId: string): Promise<void> => {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', transactionId);

    if (error) throw error;
  };

  return {
    fetchTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  };
};
