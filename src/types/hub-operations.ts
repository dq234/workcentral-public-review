export interface HubDailyOperation {
  id: string;
  workspace_id: string | null;
  coworking_space_id: string;
  log_date: string;
  
  // Power / PHCN (formerly NEPA)
  nepa_start_units: number | null; // DB column name retained for compatibility
  nepa_end_units: number | null;
  nepa_units_purchased: number | null;
  nepa_purchase_amount_ngn: number | null;
  nepa_supply_hours: number | null; // Legacy field - use phcn_power_events for detailed tracking
  
  // Diesel
  diesel_start_liters: number | null;
  diesel_end_liters: number | null;
  diesel_purchased_liters: number | null;
  diesel_purchase_amount_ngn: number | null;
  
  // Petrol / Generator
  petrol_start_liters: number | null;
  petrol_end_liters: number | null;
  petrol_purchased_liters: number | null;
  petrol_purchase_amount_ngn: number | null;
  generator_run_hours: number | null;
  
  // Inverter
  inverter_start_reading: number | null;
  inverter_end_reading: number | null;
  
  // Internet & Connectivity (NEW)
  internet_downtime_minutes: number | null;
  internet_provider_notes: string | null;
  
  // Water (NEW)
  water_start_reading: number | null;
  water_end_reading: number | null;
  water_purchase_amount_ngn: number | null;
  
  // Security (NEW)
  security_incidents_count: number | null;
  security_notes: string | null;
  
  // Clients & Notes
  clients_present_raw: string | null;
  notes: string | null;
  
  // Driver / Staff Times
  driver_start_time: string | null;
  driver_end_time: string | null;
  
  // Meta
  status: 'draft' | 'submitted' | 'approved' | 'flagged';
  created_by: string | null;
  approved_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface HubOperationAnomaly {
  id: string;
  hub_daily_operations_id: string;
  coworking_space_id: string;
  anomaly_type: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
  resolved_at: string | null;
  resolved_by: string | null;
}

export interface HubOperationLogPayload {
  workspace_id?: string;
  coworking_space_id: string;
  log_date: string;
  nepa_start_units?: number;
  nepa_end_units?: number;
  nepa_units_purchased?: number;
  nepa_purchase_amount_ngn?: number;
  nepa_supply_hours?: number;
  diesel_start_liters?: number;
  diesel_end_liters?: number;
  diesel_purchased_liters?: number;
  diesel_purchase_amount_ngn?: number;
  petrol_start_liters?: number;
  petrol_end_liters?: number;
  petrol_purchased_liters?: number;
  petrol_purchase_amount_ngn?: number;
  generator_run_hours?: number;
  inverter_start_reading?: number;
  inverter_end_reading?: number;
  // New fields
  internet_downtime_minutes?: number;
  internet_provider_notes?: string;
  water_start_reading?: number;
  water_end_reading?: number;
  water_purchase_amount_ngn?: number;
  security_incidents_count?: number;
  security_notes?: string;
  // Existing
  clients_present_raw?: string;
  notes?: string;
  driver_start_time?: string;
  driver_end_time?: string;
  status?: 'draft' | 'submitted' | 'approved' | 'flagged';
}

export interface HubOperationLogResult {
  id: string;
  log_date: string;
  status: string;
  nepa_used: number;
  diesel_used: number;
  petrol_used: number;
  anomalies: Array<{
    type: string;
    message: string;
    severity: string;
  }> | null;
  created_at: string;
  updated_at: string;
}

export interface HubOperationsAnalytics {
  summary: {
    total_nepa_units: number;
    total_diesel_liters: number;
    total_petrol_liters: number;
    total_nepa_cost: number;
    total_diesel_cost: number;
    total_petrol_cost: number;
    total_water_cost?: number;
    total_generator_hours: number;
    total_nepa_supply_hours: number;
    total_internet_downtime_minutes?: number;
    days_logged: number;
    anomaly_count: number;
  };
  by_hub: Array<{
    coworking_space_id: string;
    nepa_units: number;
    diesel_liters: number;
    petrol_liters: number;
    total_cost: number;
    days_logged: number;
    avg_nepa_per_day?: number;
    avg_diesel_per_day?: number;
  }>;
  daily_trend: Array<{
    date: string;
    nepa_units: number;
    diesel_liters: number;
    petrol_liters: number;
    generator_hours: number;
    internet_downtime?: number;
  }>;
  maintenance_summary?: {
    total_requests: number;
    open_requests: number;
    in_progress: number;
    resolved: number;
    total_cost: number;
    by_category: Record<string, number>;
  };
}

// New types for expanded module

export interface HubMaintenanceRequest {
  id: string;
  workspace_id: string | null;
  coworking_space_id: string;
  title: string;
  description: string | null;
  category: 'electrical' | 'plumbing' | 'hvac' | 'furniture' | 'cleaning' | 'security' | 'it' | 'other' | 'general';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'pending_parts' | 'resolved' | 'closed';
  reported_by: string | null;
  assigned_to: string | null;
  resolution_notes: string | null;
  cost_estimate_ngn: number | null;
  actual_cost_ngn: number | null;
  vendor_name: string | null;
  reported_at: string;
  resolved_at: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface HubBudget {
  id: string;
  workspace_id: string | null;
  coworking_space_id: string;
  budget_year: number;
  budget_month: number | null;
  nepa_budget_ngn: number;
  diesel_budget_ngn: number;
  petrol_budget_ngn: number;
  internet_budget_ngn: number;
  water_budget_ngn: number;
  maintenance_budget_ngn: number;
  security_budget_ngn: number;
  other_budget_ngn: number;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface HubAccessLog {
  id: string;
  workspace_id: string | null;
  coworking_space_id: string;
  log_date: string;
  log_time: string;
  person_name: string | null;
  person_type: 'staff' | 'member' | 'visitor' | 'contractor' | 'delivery';
  access_type: 'entry' | 'exit';
  purpose: string | null;
  host_name: string | null;
  badge_number: string | null;
  notes: string | null;
  logged_by: string | null;
  created_at: string;
}

export interface HubReportSchedule {
  id: string;
  workspace_id: string | null;
  report_name: string;
  report_type: 'daily_summary' | 'weekly_summary' | 'monthly_summary' | 'custom';
  frequency: 'daily' | 'weekly' | 'monthly';
  email_recipients: string[];
  whatsapp_recipients: string[];
  coworking_space_ids: string[];
  send_time: string;
  send_day_of_week: number | null;
  send_day_of_month: number | null;
  is_active: boolean;
  last_sent_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface BudgetComparison {
  category: string;
  budgeted: number;
  actual: number;
  variance: number;
  variancePercent: number;
}

export interface PeriodComparison {
  metric: string;
  current: number;
  previous: number;
  change: number;
  changePercent: number;
}
