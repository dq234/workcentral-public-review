import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { getCanonicalInvoiceNumber } from '@/services/canonicalInvoiceAdapter';
import { useToast } from '@/hooks/use-toast';

export interface AccountingMetrics {
  totalRevenue: number;
  totalExpenses: number;
  profit: number;
  invoicesCount: number;
  expensesCount: number;
  profitMargin: number;
}

export const useAccountingMetrics = () => {
  const { activeWorkspaceId } = useTenantIsolation();

  return useQuery({
    queryKey: ['accounting-metrics', activeWorkspaceId],
    queryFn: async (): Promise<AccountingMetrics> => {
      // Fetch invoices
      const { data: invoices } = await supabase
        .from('invoices')
        .select('total_amount, status')
        .eq('workspace_id', activeWorkspaceId || '');

      // Fetch transactions (expenses)
      const { data: transactions } = await supabase
        .from('transactions')
        .select('amount, type')
        .eq('workspace_id', activeWorkspaceId || '');

      const totalRevenue = invoices?.reduce((sum, inv) => sum + (inv.total_amount || 0), 0) || 0;
      const totalExpenses = transactions?.filter(t => t.type === 'purchase')
        .reduce((sum, t) => sum + Math.abs(t.amount || 0), 0) || 0;
      const profit = totalRevenue - totalExpenses;
      const profitMargin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0;

      return {
        totalRevenue,
        totalExpenses,
        profit,
        invoicesCount: invoices?.length || 0,
        expensesCount: transactions?.filter(t => t.type === 'purchase').length || 0,
        profitMargin,
      };
    },
    enabled: !!activeWorkspaceId,
  });
};

export const useInvoices = () => {
  const { activeWorkspaceId } = useTenantIsolation();

  return useQuery({
    queryKey: ['invoices', activeWorkspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('invoices')
        .select(`
          *,
          customer:customers(*)
        `)
        .eq('workspace_id', activeWorkspaceId || '')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!activeWorkspaceId,
  });
};

export const useCreateInvoice = () => {
  const queryClient = useQueryClient();
  const { activeWorkspaceId } = useTenantIsolation();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (invoiceData: any) => {
      // Generate canonical invoice number
      const invoiceNumber = await getCanonicalInvoiceNumber();

      // Insert into finance_invoices (CRM module table)
      const { data: invoice, error: invoiceError } = await supabase
        .from('finance_invoices')
        .insert({
          invoice_number: invoiceNumber,
          customer_id: invoiceData.customer_id || null,
          status: invoiceData.status || 'draft',
          invoice_date: invoiceData.invoice_date || new Date().toISOString().split('T')[0],
          due_date: invoiceData.due_date || null,
          subtotal: invoiceData.subtotal || invoiceData.total_amount || 0,
          discount_amount: invoiceData.discount_amount || 0,
          total_amount: invoiceData.total_amount || invoiceData.amount || 0,
          notes: invoiceData.notes || null,
          currency: invoiceData.currency || 'NGN',
        } as any)
        .select('id, invoice_number')
        .single();

      if (invoiceError) throw invoiceError;

      // Insert line items into finance_invoice_items
      const items = invoiceData.items as Array<{
        description: string;
        quantity: number;
        unit_price: number;
        total_amount: number;
      }> | undefined;

      if (items && items.length > 0 && invoice) {
        const lineItems = items.map((item) => ({
          invoice_id: invoice.id,
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          total_amount: item.total_amount ?? item.quantity * item.unit_price,
        }));

        const { error: itemsError } = await supabase
          .from('finance_invoice_items')
          .insert(lineItems);

        if (itemsError) {
          console.error('Error creating invoice items:', itemsError);
          // Non-blocking — invoice was created
        }
      }

      return invoice;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['accounting-metrics'] });
      toast({
        title: 'Success',
        description: 'Invoice created successfully',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to create invoice',
        variant: 'destructive',
      });
    },
  });
};

export const useExpenses = () => {
  const { activeWorkspaceId } = useTenantIsolation();

  return useQuery({
    queryKey: ['expenses', activeWorkspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('workspace_id', activeWorkspaceId || '')
        .eq('type', 'purchase')
        .order('transaction_date', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!activeWorkspaceId,
  });
};

export const useCreateExpense = () => {
  const queryClient = useQueryClient();
  const { activeWorkspaceId } = useTenantIsolation();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (expenseData: any) => {
      const { data, error } = await supabase
        .from('transactions')
        .insert({
          amount: expenseData.amount,
          description: expenseData.description,
          transaction_date: expenseData.date,
          type: 'purchase',
          payment_status: 'completed',
          workspace_id: activeWorkspaceId,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      queryClient.invalidateQueries({ queryKey: ['accounting-metrics'] });
      toast({
        title: 'Success',
        description: 'Expense added successfully',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to add expense',
        variant: 'destructive',
      });
    },
  });
};

export const useFinancialChartData = () => {
  const { activeWorkspaceId } = useTenantIsolation();

  return useQuery({
    queryKey: ['financial-chart-data', activeWorkspaceId],
    queryFn: async () => {
      // Get data for the last 12 months
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 12);

      // Fetch revenue data from invoices
      const { data: invoices } = await supabase
        .from('invoices')
        .select('total_amount, invoice_date')
        .eq('workspace_id', activeWorkspaceId || '')
        .gte('invoice_date', startDate.toISOString().split('T')[0]);

      // Fetch expense data from transactions
      const { data: expenses } = await supabase
        .from('transactions')
        .select('amount, transaction_date, description')
        .eq('workspace_id', activeWorkspaceId || '')
        .eq('type', 'purchase')
        .gte('transaction_date', startDate.toISOString().split('T')[0]);

      // Group data by month
      const monthlyData: { [key: string]: { income: number; expenses: number } } = {};
      const months = [];
      
      // Initialize last 12 months
      for (let i = 11; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthKey = date.toISOString().slice(0, 7); // YYYY-MM
        const monthName = date.toLocaleDateString('en-US', { month: 'short' });
        months.push(monthName);
        monthlyData[monthKey] = { income: 0, expenses: 0 };
      }

      // Process invoice data
      invoices?.forEach(invoice => {
        const monthKey = invoice.invoice_date?.slice(0, 7);
        if (monthKey && monthlyData[monthKey]) {
          monthlyData[monthKey].income += invoice.total_amount || 0;
        }
      });

      // Process expense data
      expenses?.forEach(expense => {
        const monthKey = expense.transaction_date?.slice(0, 7);
        if (monthKey && monthlyData[monthKey]) {
          monthlyData[monthKey].expenses += Math.abs(expense.amount || 0);
        }
      });

      // Convert to chart format
      const chartData = months.map((month, index) => {
        const date = new Date();
        date.setMonth(date.getMonth() - (11 - index));
        const monthKey = date.toISOString().slice(0, 7);
        return {
          month,
          income: monthlyData[monthKey]?.income || 0,
          expenses: monthlyData[monthKey]?.expenses || 0,
        };
      });

      // Calculate expense categories - using description as category for now
      const expenseCategories: { [key: string]: number } = {};
      expenses?.forEach(expense => {
        // Extract category from description or use a simple categorization
        const description = expense.description || 'Other';
        let category = 'Other';
        
        if (description.toLowerCase().includes('rent')) category = 'Rent';
        else if (description.toLowerCase().includes('salary') || description.toLowerCase().includes('payroll')) category = 'Salaries';
        else if (description.toLowerCase().includes('util')) category = 'Utilities';
        else if (description.toLowerCase().includes('market')) category = 'Marketing';
        else if (description.toLowerCase().includes('software') || description.toLowerCase().includes('license')) category = 'Software';
        else if (description.toLowerCase().includes('supply') || description.toLowerCase().includes('office')) category = 'Supplies';
        
        expenseCategories[category] = (expenseCategories[category] || 0) + Math.abs(expense.amount || 0);
      });

      const expenseCategoryData = Object.entries(expenseCategories).map(([name, value]) => ({
        name,
        value,
        color: `hsl(${Math.random() * 360}, 70%, 50%)`, // Random colors for now
      }));

      return {
        incomeData: chartData,
        expenseCategoryData,
      };
    },
    enabled: !!activeWorkspaceId,
  });
};