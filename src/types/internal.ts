
// Insertable types for internal modules - matching Supabase schema requirements

export type InsertableInternalLead = {
  email: string;
  name: string;
  source?: string;
  company?: string;
  phone?: string;
  status?: string;
  priority?: string;
  assigned_to?: string;
  notes?: string;
  metadata?: any;
};

export type InsertableInternalTicket = {
  title: string;
  description?: string;
  category?: string;
  priority?: string;
  status?: string;
  assigned_to?: string;
  reporter_id?: string;
  resolution?: string;
};

export type InsertableInternalExpense = {
  title: string;
  amount: number;
  category: string;
  description?: string;
  submitted_by?: string;
  approved_by?: string;
  status?: string;
  currency?: string;
  receipt_url?: string;
};

export type InsertableInternalLeave = {
  leave_type: string;
  start_date: string;
  end_date: string;
  days_requested: number;
  employee_id: string;
  reason?: string;
  status?: string;
  approved_by?: string;
};

export type InsertableInternalContract = {
  title: string;
  contract_type: string;
  counterparty: string;
  value?: number;
  start_date?: string;
  end_date?: string;
  status?: string;
  owner_id?: string;
  document_url?: string;
  notes?: string;
  currency?: string;
};

export type InsertableInternalKPI = {
  metric_name: string;
  target_value: number;
  current_value?: number;
  unit?: string;
  description?: string;
  owner_id?: string;
  status?: string;
};

// Update existing types to match actual Supabase schema
export interface InternalLead {
  id: string;
  name: string;
  email: string;
  company?: string;
  phone?: string;
  source?: string;
  status?: string;
  priority?: string;
  assigned_to?: string;
  notes?: string;
  metadata?: any;
  created_at: string;
  updated_at?: string;
}

export interface InternalTicket {
  id: string;
  title: string;
  description?: string;
  category?: string;
  priority?: string;
  status?: string;
  assigned_to?: string;
  reporter_id?: string;
  resolution?: string;
  resolved_at?: string;
  created_at: string;
  updated_at?: string;
}

export interface InternalExpense {
  id: string;
  title: string;
  amount: number;
  category: string;
  description?: string;
  submitted_by?: string;
  approved_by?: string;
  status?: string;
  currency?: string;
  receipt_url?: string;
  submitted_at?: string;
  approved_at?: string;
  created_at: string;
  updated_at?: string;
}

export interface InternalLeave {
  id: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  days_requested: number;
  employee_id: string;
  reason?: string;
  status?: string;
  approved_by?: string;
  approved_at?: string;
  created_at: string;
  updated_at?: string;
}

export interface InternalContract {
  id: string;
  title: string;
  contract_type: string;
  counterparty: string;
  value?: number;
  start_date?: string;
  end_date?: string;
  status?: string;
  owner_id?: string;
  document_url?: string;
  notes?: string;
  currency?: string;
  created_at: string;
  updated_at?: string;
}

export interface InternalKPI {
  id: string;
  metric_name: string;
  target_value: number;
  current_value?: number;
  unit?: string;
  description?: string;
  owner_id?: string;
  status?: string;
  created_at: string;
  updated_at?: string;
}

export interface InternalFAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  created_at: string;
  updated_at?: string;
}
