import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface FinanceOverview {
  revenue: number;
  outstanding: number;
  expenses: number;
  profit: number;
  outstandingCount: number;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  customer_id: string;
  total_amount: number;
  status: string;
  due_date: string;
  created_at: string;
  customers?: {
    name: string;
    email: string;
  };
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  approval_status: string;
  created_at: string;
}

export interface Budget {
  id: string;
  name: string;
  budget_type: string;
  allocated_amount: number;
  spent_amount: number;
  period_start: string;
  period_end: string;
}

export const useFinanceManagement = () => {
  const [loading, setLoading] = useState(false);

  const callFinanceAPI = useCallback(async (action: string, data: any = {}) => {
    setLoading(true);
    try {
      const { data: result, error } = await supabase.functions.invoke('finance-management', {
        body: { action, data }
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!result?.success) {
        throw new Error(result?.error || 'Unknown error occurred');
      }

      return result.data;
    } catch (error) {
      console.error('Finance API Error:', error);
      toast.error(error instanceof Error ? error.message : 'Finance operation failed');
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const getFinancialOverview = useCallback(async (locationId: string): Promise<FinanceOverview> => {
    return callFinanceAPI('get_financial_overview', { locationId });
  }, [callFinanceAPI]);

  const getInvoices = useCallback(async (locationId: string, filters?: any): Promise<Invoice[]> => {
    return callFinanceAPI('get_invoices', { locationId, filters });
  }, [callFinanceAPI]);

  const createInvoice = useCallback(async (invoice: Partial<Invoice>): Promise<Invoice> => {
    const result = await callFinanceAPI('create_invoice', { invoice });
    toast.success('Invoice created successfully');
    return result;
  }, [callFinanceAPI]);

  const updateInvoice = useCallback(async (invoiceId: string, updates: Partial<Invoice>): Promise<Invoice> => {
    const result = await callFinanceAPI('update_invoice', { invoiceId, updates });
    toast.success('Invoice updated successfully');
    return result;
  }, [callFinanceAPI]);

  const getExpenses = useCallback(async (locationId: string, filters?: any): Promise<Expense[]> => {
    return callFinanceAPI('get_expenses', { locationId, filters });
  }, [callFinanceAPI]);

  const createExpense = useCallback(async (expense: Partial<Expense>): Promise<Expense> => {
    const result = await callFinanceAPI('create_expense', { expense });
    toast.success('Expense recorded successfully');
    return result;
  }, [callFinanceAPI]);

  const getBudgets = useCallback(async (locationId: string): Promise<Budget[]> => {
    return callFinanceAPI('get_budgets', { locationId });
  }, [callFinanceAPI]);

  const getFinancialReports = useCallback(async (locationId: string, period: string) => {
    return callFinanceAPI('get_financial_reports', { locationId, period });
  }, [callFinanceAPI]);

  return {
    loading,
    getFinancialOverview,
    getInvoices,
    createInvoice,
    updateInvoice,
    getExpenses,
    createExpense,
    getBudgets,
    getFinancialReports
  };
};