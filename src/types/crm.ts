// CRM client interface for unified API
export interface CRMClient {
  id: string;
  company_name: string;
  primary_contact_name?: string;
  primary_contact_email?: string;
  primary_contact_phone?: string;
  lifecycle_stage: string;
  priority: string;
  source?: string;
  assigned_to?: string;
  annual_revenue?: number;
  tags?: string[];
  workspace_id: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

// Unified deals interface (replaces both CRM and Sales deals)
export interface UnifiedDeal {
  id: string;
  workspace_id: string;
  deal_name: string;
  description?: string;
  client_name: string;
  client_contact_id?: string;
  lead_id?: string;
  deal_value: number;
  currency: string;
  stage: string;
  pipeline_stage_id?: string;
  status: string;
  priority: string;
  probability: number;
  ai_win_probability: number;
  expected_close_date?: string;
  actual_close_date?: string;
  won?: boolean;
  source?: string;
  deal_type: string;
  assigned_to?: string;
  tags: string[];
  custom_fields: any;
  activities: any[];
  documents: any[];
  competitors: any[];
  notes?: string;
  next_action?: string;
  next_action_date?: string;
  risk_level: string;
  last_activity_date?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  // Relations
  client?: CRMClient;
  lead?: {
    name: string;
    email?: string;
  };
  stage_info?: {
    name: string;
    color: string;
    stage_order: number;
  };
}

// CRM Metrics interface
export interface CRMMetrics {
  total_leads: number;
  hot_leads: number;
  total_deals: number;
  total_value: number;
  won_deals: number;
  active_pipeline: number;
  conversion_rate: number;
  avg_deal_size: number;
  activities_count: number;
  win_rate: number;
}