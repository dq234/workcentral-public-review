// Unified types for consolidated Sales & CRM system
import type { SalesLead, SalesDeal } from '../types';
import type { CRMClient } from '@/types/crm';

// Unified Customer interface that combines CRM Client and Sales Lead data
export interface UnifiedCustomer {
  id: string;
  workspace_id: string;
  
  // Core contact information (from both CRM and Sales)
  name: string; // maps to company_name for CRM, name for leads
  primary_contact_name?: string;
  email: string;
  phone?: string;
  company?: string;
  title?: string;
  
  // Address and location data
  address?: string;
  country?: string;
  
  // Sales-specific fields
  source: string;
  temperature: 'cold' | 'warm' | 'hot';
  score: number;
  ai_score: number;
  probability: number;
  value: number;
  
  // CRM-specific fields
  lifecycle_stage: string; // lead, prospect, customer, etc.
  priority: string;
  annual_revenue?: number;
  credit_limit?: number;
  payment_terms?: string;
  currency?: string;
  
  // Relationship and engagement data
  assigned_to?: string;
  lead_data: Record<string, any>;
  enrichment_data: Record<string, any>;
  engagement_history: any[];
  tags: string[];
  
  // Activity tracking
  last_contacted?: string;
  next_follow_up?: string;
  
  // Conversion tracking
  converted_at?: string;
  converted_to_deal_id?: string;
  
  // System fields
  status: string;
  is_active?: boolean;
  created_at: string;
  updated_at: string;
  created_by?: string;
  
  // Source tracking
  data_source: 'crm' | 'sales' | 'unified';
  crm_client_id?: string; // if originated from CRM
  sales_lead_id?: string; // if originated from sales
}

// Customer lifecycle stages unified across CRM and Sales
export type CustomerLifecycleStage = 
  | 'visitor'
  | 'lead' 
  | 'prospect'
  | 'qualified'
  | 'proposal'
  | 'negotiation'
  | 'customer'
  | 'advocate'
  | 'churned';

// Unified customer filters and search
export interface CustomerFilters {
  lifecycle_stage?: CustomerLifecycleStage[];
  temperature?: ('cold' | 'warm' | 'hot')[];
  assigned_to?: string[];
  tags?: string[];
  source?: string[];
  score_range?: { min: number; max: number };
  value_range?: { min: number; max: number };
  date_range?: { start: string; end: string };
  search_query?: string;
}

// Customer analytics and metrics
export interface CustomerMetrics {
  total_customers: number;
  by_lifecycle_stage: Record<CustomerLifecycleStage, number>;
  by_temperature: Record<'cold' | 'warm' | 'hot', number>;
  by_source: Record<string, number>;
  average_score: number;
  total_value: number;
  conversion_rates: {
    lead_to_prospect: number;
    prospect_to_customer: number;
    overall_conversion: number;
  };
  engagement_metrics: {
    last_30_days: number;
    avg_time_to_convert: number;
    most_active_sources: string[];
  };
}

// Customer activity unified from both systems
export interface UnifiedCustomerActivity {
  id: string;
  customer_id: string;
  activity_type: string;
  subject: string;
  description?: string;
  activity_date: string;
  duration_minutes?: number;
  outcome?: string;
  follow_up_required: boolean;
  follow_up_date?: string;
  activity_data: Record<string, any>;
  source_system: 'crm' | 'sales';
  source_activity_id: string;
  created_at: string;
  created_by?: string;
}

// Data synchronization status
export interface SyncStatus {
  last_sync: string;
  status: 'synced' | 'syncing' | 'error' | 'pending';
  crm_count: number;
  sales_count: number;
  unified_count: number;
  conflicts: number;
  errors?: string[];
}

// Customer creation/update payload
export interface CustomerPayload {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  title?: string;
  source: string;
  temperature?: 'cold' | 'warm' | 'hot';
  lifecycle_stage?: CustomerLifecycleStage;
  priority?: string;
  value?: number;
  assigned_to?: string;
  tags?: string[];
  address?: string;
  country?: string;
  annual_revenue?: number;
  lead_data?: Record<string, any>;
}