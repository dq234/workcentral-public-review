import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

// Enhanced Finance Types
export interface FinanceCategory {
  id: string;
  workspace_id: string;
  name: string;
  description?: string;
  category_type: 'income' | 'expense' | 'both';
  parent_category_id?: string;
  color_code: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface FinanceVendor {
  id: string;
  workspace_id: string;
  vendor_name: string;
  contact_email?: string;
  contact_phone?: string;
  address?: any;
  tax_id?: string;
  payment_terms: string;
  default_category_id?: string;
  vendor_type: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface FinanceQuote {
  id: string;
  workspace_id: string;
  quote_number: string;
  customer_id?: string;
  customer_name: string;
  customer_email?: string;
  quote_date: string;
  expiry_date?: string;
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired' | 'converted';
  subtotal_amount: number;
  tax_rate: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  notes?: string;
  terms_conditions?: string;
  converted_invoice_id?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  items?: FinanceQuoteItem[];
}

export interface FinanceQuoteItem {
  id: string;
  quote_id: string;
  item_name: string;
  description?: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  tax_rate: number;
  created_at: string;
}

export interface Invoice {
  id: string;
  workspace_id: string;
  invoice_number: string;
  customer_id?: string;
  customer_name: string;
  customer_email?: string;
  invoice_date: string;
  due_date?: string;
  status: 'draft' | 'sent' | 'partially_paid' | 'paid' | 'overdue' | 'cancelled';
  subtotal_amount: number;
  tax_rate: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  paid_amount: number;
  notes?: string;
  payment_terms: string;
  quote_id?: string;
  recurring_invoice_id?: string;
  sent_date?: string;
  paid_date?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  approval_status?: string;
  auto_send_enabled?: boolean;
  auto_reminder_enabled?: boolean;
  payment_terms_days?: number;
  currency?: string;
  customer?: {
    name: string;
    email: string;
    company_name?: string;
  };
  amount?: number;
}

export interface Expense {
  id: string;
  amount: number;
  description: string;
  expense_date: string;
  category_id: string;
  approval_status: string;
  receipt_ai_data: any;
  project_id?: string;
  billable_to_client: boolean;
  reimbursement_status: string;
  workspace_id: string;
  created_by: string;
}

export interface Budget {
  id: string;
  name: string;
  description?: string;
  budget_type: string;
  budget_amount: number;
  spent_amount: number;
  period_start: string;
  period_end: string;
  currency: string;
  alert_threshold_percentage: number;
  workspace_id: string;
}

export interface ExpensePolicy {
  id: string;
  name: string;
  description: string;
  daily_limit: number;
  monthly_limit: number;
  requires_approval_above: number;
  auto_approve_below: number;
  allowed_categories: string[];
  workspace_id: string;
}

export class FinanceService {
  private workspaceId: string;

  constructor(workspaceId: string) {
    this.workspaceId = workspaceId;
  }

  async getCategories(): Promise<FinanceCategory[]> {
    return [];
  }

  async createCategory(category: Omit<FinanceCategory, 'id' | 'workspace_id' | 'created_at' | 'updated_at'>): Promise<FinanceCategory> {
    return {
      id: crypto.randomUUID(),
      workspace_id: this.workspaceId,
      ...category,
      color_code: category.color_code || '#6366f1',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  async getVendors(): Promise<FinanceVendor[]> {
    return [];
  }

  async createVendor(vendor: Omit<FinanceVendor, 'id' | 'workspace_id' | 'created_at' | 'updated_at'>): Promise<FinanceVendor> {
    return {
      id: crypto.randomUUID(),
      workspace_id: this.workspaceId,
      ...vendor,
      vendor_type: vendor.vendor_type || 'service_provider',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  async getQuotes(): Promise<FinanceQuote[]> {
    return [];
  }

  async createQuote(quote: Omit<FinanceQuote, 'id' | 'workspace_id' | 'created_at' | 'updated_at' | 'quote_number'>): Promise<FinanceQuote> {
    return {
      id: crypto.randomUUID(),
      workspace_id: this.workspaceId,
      quote_number: `QT-${Date.now()}`,
      ...quote,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  async getInvoices(filters?: any): Promise<Invoice[]> {
    return [];
  }

  async createInvoice(invoiceData: Partial<Invoice>): Promise<string> {
    return crypto.randomUUID();
  }

  async updateInvoice(id: string, updates: Partial<Invoice>): Promise<void> {
    console.log('Invoice updated:', id, updates);
  }

  async approveInvoice(id: string, userId: string): Promise<void> {
    console.log('Invoice approved:', id, userId);
  }

  async getExpenses(filters?: any): Promise<Expense[]> {
    return [];
  }

  async createExpense(expenseData: Partial<Expense>): Promise<string> {
    return crypto.randomUUID();
  }

  async updateExpense(id: string, updates: Partial<Expense>): Promise<void> {
    console.log('Expense updated:', id, updates);
  }

  async approveExpense(id: string, userId: string): Promise<void> {
    console.log('Expense approved:', id, userId);
  }

  async getBudgets(): Promise<Budget[]> {
    return [];
  }

  async createBudget(budgetData: Partial<Budget>): Promise<string> {
    return crypto.randomUUID();
  }

  async updateBudget(id: string, updates: Partial<Budget>): Promise<void> {
    console.log('Budget updated:', id, updates);
  }

  async getExpensePolicies(): Promise<any[]> {
    return [];
  }

  async processReceiptAIFile(file: File): Promise<any> {
    return {
      amount: 0,
      description: 'AI-processed receipt',
      vendor: 'Unknown',
      date: new Date().toISOString().split('T')[0]
    };
  }

  async updateExpenseRecord(expenseId: string, updateData: Partial<Expense>): Promise<void> {
    console.log('Expense record updated:', expenseId, updateData);
  }

  async generateFinancialReport(reportType: string, options: any): Promise<any> {
    return {
      type: reportType,
      data: {},
      generated_at: new Date().toISOString()
    };
  }

  async enableInvoiceAutomation(invoiceId: string, settings: any): Promise<void> {
    console.log('Invoice automation enabled:', invoiceId, settings);
  }

  async getFinancialMetrics(): Promise<any> {
    return {
      total_revenue: 0,
      total_expenses: 0,
      net_profit: 0,
      outstanding_invoices: 0
    };
  }
}

export const useFinanceService = () => {
  const { activeWorkspaceId } = useTenantIsolation();
  
  if (!activeWorkspaceId) {
    throw new Error('No active workspace found');
  }

  return new FinanceService(activeWorkspaceId);
};

export const financeService = {
  async getInvoices(workspaceId: string, filters?: any) {
    const service = new FinanceService(workspaceId);
    return service.getInvoices(filters);
  },
  async createInvoice(invoiceData: Partial<Invoice>) {
    if (!invoiceData.workspace_id) throw new Error('Workspace ID required');
    const service = new FinanceService(invoiceData.workspace_id);
    return service.createInvoice(invoiceData);
  },
  async getExpenses(workspaceId: string, filters?: any) {
    const service = new FinanceService(workspaceId);
    return service.getExpenses(filters);
  },
  async createExpense(expenseData: Partial<Expense>) {
    if (!expenseData.workspace_id) throw new Error('Workspace ID required');
    const service = new FinanceService(expenseData.workspace_id);
    return service.createExpense(expenseData);
  },
  async getBudgets(workspaceId: string) {
    const service = new FinanceService(workspaceId);
    return service.getBudgets();
  },
  async createBudget(budgetData: Partial<Budget>) {
    if (!budgetData.workspace_id) throw new Error('Workspace ID required');
    const service = new FinanceService(budgetData.workspace_id);
    return service.createBudget(budgetData);
  },
  async getExpensePolicies() {
    const service = new FinanceService('temp');
    return service.getExpensePolicies();
  },
  async processReceiptAIFile(file: File) {
    const service = new FinanceService('temp');
    return service.processReceiptAIFile(file);
  },
  async updateExpenseRecord(expenseId: string, updateData: Partial<Expense>) {
    const service = new FinanceService('temp');
    return service.updateExpenseRecord(expenseId, updateData);
  },
  async generateFinancialReport(reportType: string, options: any) {
    const service = new FinanceService('temp');
    return service.generateFinancialReport(reportType, options);
  },
  async enableInvoiceAutomation(invoiceId: string, settings: any) {
    const service = new FinanceService('temp');
    return service.enableInvoiceAutomation(invoiceId, settings);
  }
};
