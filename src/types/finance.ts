export interface Invoice {
  id: string;
  invoice_number: string;
  customer_id: string;
  amount: number;
  total_amount: number;
  status: string;
  due_date: string;
  invoice_date: string;
  currency: string;
  approval_status: string;
  auto_send_enabled: boolean;
  auto_reminder_enabled: boolean;
  payment_terms_days: number;
  workspace_id: string;
  customer?: {
    name: string;
    email: string;
    company_name?: string;
  };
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