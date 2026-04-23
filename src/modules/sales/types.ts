export interface SalesLead {
  id: string;
  workspace_id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  title?: string;
  source: string;
  status: string;
  score: number;
  ai_score: number;
  temperature: 'cold' | 'warm' | 'hot';
  assigned_to?: string;
  value: number;
  probability: number;
  lead_data: Record<string, any>;
  enrichment_data: Record<string, any>;
  engagement_history: any[];
  tags: string[];
  last_contacted?: string;
  next_follow_up?: string;
  converted_at?: string;
  converted_to_deal_id?: string;
  created_at: string;
  updated_at: string;
}

export interface SalesDeal {
  id: string;
  workspace_id: string;
  title: string;
  description?: string;
  client_name: string;
  client_email?: string;
  value: number;
  currency: string;
  stage: string;
  pipeline_id?: string;
  probability: number;
  ai_win_probability: number;
  expected_close_date?: string;
  actual_close_date?: string;
  assigned_to?: string;
  source_lead_id?: string;
  deal_type: string;
  priority: string;
  risk_score: number;
  competitor_info: Record<string, any>;
  deal_data: Record<string, any>;
  next_best_action?: string;
  days_in_stage: number;
  last_activity?: string;
  activities: any[];
  documents: any[];
  communications: any[];
  tags: string[];
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export interface PipelineStage {
  id: string;
  workspace_id: string;
  pipeline_id?: string;
  stage_name: string;
  stage_order: number;
  probability_range: { min: number; max: number };
  is_closed: boolean;
  is_won: boolean;
  automation_rules: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface SalesActivity {
  id: string;
  workspace_id: string;
  activity_type: string;
  subject: string;
  description?: string;
  activity_date: string;
  duration_minutes?: number;
  lead_id?: string;
  deal_id?: string;
  contact_id?: string;
  assigned_to?: string;
  completed: boolean;
  outcome?: string;
  follow_up_required: boolean;
  follow_up_date?: string;
  activity_data: Record<string, any>;
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export interface AutomationRule {
  id: string;
  workspace_id: string;
  rule_name: string;
  trigger_type: string;
  trigger_conditions: Record<string, any>;
  actions: any[];
  is_active: boolean;
  execution_count: number;
  last_executed?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface SalesForecast {
  id: string;
  workspace_id: string;
  forecast_period: string;
  period_start: string;
  period_end: string;
  forecast_type: string;
  ai_predicted_amount: number;
  confidence_level: number;
  actual_amount?: number;
  best_case_amount: number;
  worst_case_amount: number;
  commit_amount: number;
  ai_accuracy_score?: number;
  territory_id?: string;
  user_id?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export interface SalesTerritory {
  id: string;
  workspace_id: string;
  territory_name: string;
  description?: string;
  regions: string[];
  assigned_reps: string[];
  target_value: number;
  current_value: number;
  deal_count: number;
  lead_count: number;
  conversion_rate: number;
  territory_data: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface LeadScoringConfig {
  id: string;
  workspace_id: string;
  factor_name: string;
  factor_type: string;
  weight: number;
  conditions: Record<string, any>;
  points: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}