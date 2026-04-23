import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';

export interface FinanceExpense {
  id: string;
  workspace_id: string;
  category_id?: string;
  project_id?: string;
  vendor_name?: string;
  amount: number;
  currency: string;
  expense_date: string;
  description?: string;
  receipt_url?: string;
  payment_method?: string;
  approval_status: 'pending' | 'approved' | 'rejected';
  approved_by?: string;
  approved_at?: string;
  billable_to_client: boolean;
  reimbursement_status: 'none' | 'pending' | 'processed';
  tags?: string[];
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface FinanceCategory {
  id: string;
  workspace_id: string;
  name: string;
  description?: string;
  category_type: 'expense' | 'income' | 'tax';
  is_active: boolean;
  parent_category_id?: string;
  tax_deductible: boolean;
  created_at: string;
  updated_at: string;
}

export interface FinanceBudgetAlert {
  id: string;
  workspace_id: string;
  budget_id: string;
  alert_type: 'threshold_reached' | 'overspend' | 'forecast_warning';
  threshold_percentage: number;
  current_percentage: number;
  alert_message: string;
  is_acknowledged: boolean;
  acknowledged_by?: string;
  acknowledged_at?: string;
  created_at: string;
}

export interface FinanceMetrics {
  total_revenue: number;
  total_expenses: number;
  net_profit: number;
  outstanding_invoices: number;
  overdue_invoices: number;
  total_budget: number;
  budget_spent: number;
  budget_remaining: number;
  budget_utilization: number;
  expense_categories: Record<string, number>;
  monthly_revenue: number;
  monthly_expenses: number;
  monthly_profit: number;
}

export const useComprehensiveFinance = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch finance metrics
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['finance-metrics', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return null;

      const { data, error } = await supabase.rpc('get_finance_metrics_safe', {
        p_workspace_id: activeWorkspace.id
      });

      if (error) {
        console.error('Error fetching finance metrics:', error);
        return {
          total_revenue: 0,
          total_expenses: 0,
          net_profit: 0,
          outstanding_invoices: 0,
          overdue_invoices: 0,
          total_budget: 0,
          budget_spent: 0,
          budget_remaining: 0,
          budget_utilization: 0,
          expense_categories: {},
          monthly_revenue: 0,
          monthly_expenses: 0,
          monthly_profit: 0
        };
      }

      return (data as unknown) as FinanceMetrics;
    },
    enabled: !!activeWorkspace?.id,
  });

  // Fetch expenses
  const { data: expenses, isLoading: expensesLoading } = useQuery({
    queryKey: ['finance-expenses', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];

      const { data, error } = await supabase
        .from('finance_expenses')
        .select(`
          *,
          category:finance_expense_categories!fk_finance_expenses_category(name, category_type)
        `)
        .eq('workspace_id', activeWorkspace.id)
        .order('expense_date', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Error fetching expenses:', error);
        return [];
      }

      return data as FinanceExpense[];
    },
    enabled: !!activeWorkspace?.id,
  });

  // Fetch categories
  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['finance-categories', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];

      const { data, error } = await supabase
        .from('finance_expense_categories')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .eq('is_active', true)
        .order('name');

      if (error) {
        console.error('Error fetching categories:', error);
        return [];
      }

      return data as FinanceCategory[];
    },
    enabled: !!activeWorkspace?.id,
  });

  // Fetch budgets
  const { data: budgets, isLoading: budgetsLoading } = useQuery({
    queryKey: ['finance-budgets', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];

      const { data, error } = await supabase
        .from('finance_budgets')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching budgets:', error);
        return [];
      }

      return data;
    },
    enabled: !!activeWorkspace?.id,
  });

  // Fetch budget alerts
  const { data: budgetAlerts, isLoading: alertsLoading } = useQuery({
    queryKey: ['finance-budget-alerts', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];

      const { data, error } = await supabase
        .from('finance_budget_alerts')
        .select(`
          *,
          budget:finance_budgets(name, budget_amount)
        `)
        .eq('workspace_id', activeWorkspace.id)
        .eq('is_acknowledged', false)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching budget alerts:', error);
        return [];
      }

      return data as FinanceBudgetAlert[];
    },
    enabled: !!activeWorkspace?.id,
  });

  // Create expense mutation
  const createExpenseMutation = useMutation({
    mutationFn: async (expenseData: {
      category_id?: string;
      project_id?: string;
      vendor_name?: string;
      amount: number;
      currency?: string;
      expense_date: string;
      description?: string;
      receipt_url?: string;
      payment_method?: string;
      billable_to_client?: boolean;
      tags?: string[];
    }) => {
      if (!activeWorkspace?.id || !user?.id) {
        throw new Error('No active workspace or user');
      }

      const { data, error } = await supabase
        .from('finance_expenses')
        .insert({
          workspace_id: activeWorkspace.id,
          created_by: user.id,
          description: expenseData.description || '',
          ...expenseData,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['finance-expenses'] });
      queryClient.invalidateQueries({ queryKey: ['finance-metrics'] });
      toast({
        title: 'Expense Created',
        description: 'The expense has been created successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Create Expense',
        description: 'There was an error creating the expense.',
        variant: 'destructive',
      });
      console.error('Create expense error:', error);
    },
  });

  // Approve expense mutation
  const approveExpenseMutation = useMutation({
    mutationFn: async ({ expenseId, status }: { expenseId: string; status: 'approved' | 'rejected' }) => {
      if (!user?.id) {
        throw new Error('No user logged in');
      }

      const { data, error } = await supabase
        .from('finance_expenses')
        .update({
          approval_status: status,
          approved_by: user.id,
          approved_at: new Date().toISOString(),
        })
        .eq('id', expenseId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ['finance-expenses'] });
      queryClient.invalidateQueries({ queryKey: ['finance-metrics'] });
      toast({
        title: `Expense ${status === 'approved' ? 'Approved' : 'Rejected'}`,
        description: `The expense has been ${status}.`,
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Update Expense',
        description: 'There was an error updating the expense.',
        variant: 'destructive',
      });
      console.error('Approve expense error:', error);
    },
  });

  // Create budget mutation
  const createBudgetMutation = useMutation({
    mutationFn: async (budgetData: any) => {
      if (!activeWorkspace?.id) {
        throw new Error('No active workspace');
      }

      const { data, error } = await supabase
        .from('finance_budgets')
        .insert({
          workspace_id: activeWorkspace.id,
          ...budgetData,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['finance-budgets'] });
      queryClient.invalidateQueries({ queryKey: ['finance-metrics'] });
      toast({
        title: 'Budget Created',
        description: 'The budget has been created successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Create Budget',
        description: 'There was an error creating the budget.',
        variant: 'destructive',
      });
      console.error('Create budget error:', error);
    },
  });

  // Update invoice mutation
  const updateInvoiceMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const { data, error } = await supabase
        .from('finance_invoices')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['finance-invoices'] });
      queryClient.invalidateQueries({ queryKey: ['finance-metrics'] });
      toast({
        title: 'Invoice Updated',
        description: 'The invoice has been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Update Invoice',
        description: 'There was an error updating the invoice.',
        variant: 'destructive',
      });
      console.error('Update invoice error:', error);
    },
  });

  // Acknowledge budget alert mutation
  const acknowledgeBudgetAlertMutation = useMutation({
    mutationFn: async (alertId: string) => {
      if (!user?.id) {
        throw new Error('No user logged in');
      }

      const { data, error } = await supabase
        .from('finance_budget_alerts')
        .update({
          is_acknowledged: true,
          acknowledged_by: user.id,
          acknowledged_at: new Date().toISOString(),
        })
        .eq('id', alertId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['finance-budget-alerts'] });
      toast({
        title: 'Alert Acknowledged',
        description: 'The budget alert has been acknowledged.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Acknowledge Alert',
        description: 'There was an error acknowledging the alert.',
        variant: 'destructive',
      });
      console.error('Acknowledge alert error:', error);
    },
  });

  // Utility functions
  const getPendingExpenses = () => {
    return expenses?.filter(expense => expense.approval_status === 'pending') || [];
  };

  const getApprovedExpenses = () => {
    return expenses?.filter(expense => expense.approval_status === 'approved') || [];
  };

  const getExpensesByCategory = (categoryId: string) => {
    return expenses?.filter(expense => expense.category_id === categoryId) || [];
  };

  const getCriticalAlerts = () => {
    return budgetAlerts?.filter(alert => alert.alert_type === 'overspend') || [];
  };

  // Real-time subscriptions for live updates
  useEffect(() => {
    if (!activeWorkspace?.id) return;

    const expensesChannel = supabase
      .channel('finance-expenses-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'finance_expenses',
          filter: `workspace_id=eq.${activeWorkspace.id}`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['finance-expenses'] });
          queryClient.invalidateQueries({ queryKey: ['finance-metrics'] });
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'finance_budgets',
          filter: `workspace_id=eq.${activeWorkspace.id}`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['finance-budgets'] });
          queryClient.invalidateQueries({ queryKey: ['finance-metrics'] });
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'finance_budget_alerts',
          filter: `workspace_id=eq.${activeWorkspace.id}`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['finance-budget-alerts'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(expensesChannel);
    };
  }, [activeWorkspace?.id, queryClient]);

  const isLoading = metricsLoading || expensesLoading || categoriesLoading || budgetsLoading || alertsLoading;

  return {
    // Data
    metrics: metrics || {
      total_revenue: 0,
      total_expenses: 0,
      net_profit: 0,
      outstanding_invoices: 0,
      overdue_invoices: 0,
      total_budget: 0,
      budget_spent: 0,
      budget_remaining: 0,
      budget_utilization: 0,
      expense_categories: {},
      monthly_revenue: 0,
      monthly_expenses: 0,
      monthly_profit: 0
    },
    expenses: expenses || [],
    categories: categories || [],
    budgets: budgets || [],
    budgetAlerts: budgetAlerts || [],
    
    // Loading states
    isLoading,
    isCreatingExpense: createExpenseMutation.isPending,
    isCreatingBudget: createBudgetMutation.isPending,
    isUpdatingInvoice: updateInvoiceMutation.isPending,
    isApprovingExpense: approveExpenseMutation.isPending,
    isAcknowledgingAlert: acknowledgeBudgetAlertMutation.isPending,
    
    // Actions
    createExpense: createExpenseMutation.mutate,
    createBudget: createBudgetMutation.mutate,
    updateInvoice: updateInvoiceMutation.mutate,
    approveExpense: approveExpenseMutation.mutate,
    acknowledgeBudgetAlert: acknowledgeBudgetAlertMutation.mutate,
    
    // Utilities
    getPendingExpenses,
    getApprovedExpenses,
    getExpensesByCategory,
    getCriticalAlerts,
  };
};