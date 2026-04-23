// CRM Integration Layer for Unified Sales & CRM System
import { supabase } from '@/integrations/supabase/client';
import type { CRMClient } from '@/types/crm';
import type { SalesLead } from '../types';
import type { UnifiedCustomer, CustomerLifecycleStage } from '../types/unified';

/**
 * Bridge layer between CRM and Sales systems
 * Handles data transformation and synchronization
 */

// Transform CRM Client to Unified Customer
export const transformCRMClientToUnified = (client: CRMClient): UnifiedCustomer => {
  return {
    id: client.id,
    workspace_id: client.workspace_id,
    
    // Core contact info
    name: client.company_name || '',
    primary_contact_name: client.primary_contact_name,
    email: client.primary_contact_email || '',
    phone: client.primary_contact_phone,
    company: client.company_name,
    title: client.primary_contact_name,
    
    // Address (CRM doesn't have these fields)
    address: '',
    country: '',
    
    // Sales fields (derived from CRM data)
    source: client.source || 'crm',
    temperature: mapLifecycleToTemperature(client.lifecycle_stage),
    score: calculateScoreFromCRM(client),
    ai_score: 75, // Default since CRM doesn't have ai_score
    probability: mapLifecycleToProbability(client.lifecycle_stage),
    value: client.annual_revenue || 0,
    
    // CRM fields
    lifecycle_stage: client.lifecycle_stage,
    priority: client.priority,
    annual_revenue: client.annual_revenue,
    credit_limit: 0, // Default since CRM doesn't have this
    payment_terms: '', // Default since CRM doesn't have this
    currency: 'USD', // Default since CRM doesn't have this
    
    // Engagement
    assigned_to: client.assigned_to,
    lead_data: {}, // Default since CRM doesn't have client_data
    enrichment_data: {}, // Default since CRM doesn't have this
    engagement_history: [], // Default since CRM doesn't have this
    tags: client.tags || [],
    
    // Activity - using defaults since CRM doesn't have these
    last_contacted: '',
    next_follow_up: '',
    
    // Status
    status: 'active', // Default since CRM doesn't have status
    is_active: client.is_active,
    created_at: client.created_at,
    updated_at: client.updated_at || client.created_at,
    created_by: '', // Default since CRM doesn't have created_by
    
    // Source tracking
    data_source: 'crm',
    crm_client_id: client.id,
  };
};

// Transform Sales Lead to Unified Customer
export const transformSalesLeadToUnified = (lead: SalesLead): UnifiedCustomer => {
  return {
    id: lead.id,
    workspace_id: lead.workspace_id,
    
    // Core contact info
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    company: lead.company,
    title: lead.title,
    
    // Sales fields
    source: lead.source,
    temperature: lead.temperature,
    score: lead.score,
    ai_score: lead.ai_score,
    probability: lead.probability,
    value: lead.value,
    
    // CRM fields (derived from sales data)
    lifecycle_stage: mapTemperatureToLifecycle(lead.temperature),
    priority: mapTemperatureToPriority(lead.temperature),
    currency: 'USD', // default
    
    // Engagement
    assigned_to: lead.assigned_to,
    lead_data: lead.lead_data,
    enrichment_data: lead.enrichment_data,
    engagement_history: lead.engagement_history,
    tags: lead.tags,
    
    // Activity
    last_contacted: lead.last_contacted,
    next_follow_up: lead.next_follow_up,
    converted_at: lead.converted_at,
    converted_to_deal_id: lead.converted_to_deal_id,
    
    // Status
    status: lead.status,
    created_at: lead.created_at,
    updated_at: lead.updated_at,
    
    // Source tracking
    data_source: 'sales',
    sales_lead_id: lead.id,
  };
};

// Helper functions for data mapping
const mapLifecycleToTemperature = (lifecycle: string): 'cold' | 'warm' | 'hot' => {
  switch (lifecycle?.toLowerCase()) {
    case 'hot_lead':
    case 'qualified':
    case 'proposal':
    case 'negotiation':
      return 'hot';
    case 'warm_lead':
    case 'prospect':
    case 'interested':
      return 'warm';
    default:
      return 'cold';
  }
};

const mapTemperatureToLifecycle = (temperature: string): CustomerLifecycleStage => {
  switch (temperature) {
    case 'hot':
      return 'qualified';
    case 'warm':
      return 'prospect';
    default:
      return 'lead';
  }
};

const mapLifecycleToProbability = (lifecycle: string): number => {
  switch (lifecycle?.toLowerCase()) {
    case 'customer':
      return 100;
    case 'negotiation':
      return 80;
    case 'proposal':
      return 60;
    case 'qualified':
      return 40;
    case 'prospect':
      return 25;
    case 'lead':
      return 15;
    default:
      return 10;
  }
};

const mapTemperatureToPriority = (temperature: string): string => {
  switch (temperature) {
    case 'hot':
      return 'high';
    case 'warm':
      return 'medium';
    default:
      return 'low';
  }
};

const calculateScoreFromCRM = (client: CRMClient): number => {
  let score = 0;
  
  // Base score from lifecycle
  const lifecycleScores: Record<string, number> = {
    'customer': 100,
    'negotiation': 85,
    'proposal': 70,
    'qualified': 60,
    'prospect': 40,
    'lead': 25,
  };
  
  score += lifecycleScores[client.lifecycle_stage?.toLowerCase()] || 10;
  
  // Revenue impact
  if (client.annual_revenue) {
    if (client.annual_revenue > 1000000) score += 20;
    else if (client.annual_revenue > 100000) score += 10;
    else if (client.annual_revenue > 50000) score += 5;
  }
  
  // Engagement recency (use updated_at since CRM doesn't have last_contacted)
  if (client.updated_at) {
    const daysSinceUpdate = Math.floor(
      (Date.now() - new Date(client.updated_at).getTime()) / (1000 * 60 * 60 * 24)
    );
    
    if (daysSinceUpdate < 7) score += 10;
    else if (daysSinceUpdate < 30) score += 5;
    else if (daysSinceUpdate > 90) score -= 10;
  }
  
  return Math.max(0, Math.min(100, score));
};

// Fetch and transform CRM clients to unified format
export const fetchCRMClientsAsUnified = async (workspaceId: string): Promise<UnifiedCustomer[]> => {
  try {
    const { data, error } = await supabase
      .from('crm_master_clients')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('is_active', true)
      .order('updated_at', { ascending: false });

    if (error) throw error;

    return (data || []).map(transformCRMClientToUnified);
  } catch (error) {
    console.error('Error fetching CRM clients:', error);
    return [];
  }
};

// Fetch and transform sales leads to unified format
export const fetchSalesLeadsAsUnified = async (workspaceId: string): Promise<UnifiedCustomer[]> => {
  try {
    const { data, error } = await supabase
      .from('sales_leads')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('updated_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((lead: any) => transformSalesLeadToUnified(lead as SalesLead));
  } catch (error) {
    console.error('Error fetching sales leads:', error);
    return [];
  }
};

// Detect and resolve duplicate customers across systems
export const detectDuplicates = (customers: UnifiedCustomer[]): UnifiedCustomer[][] => {
  const duplicateGroups: UnifiedCustomer[][] = [];
  const processed = new Set<string>();

  customers.forEach(customer => {
    if (processed.has(customer.id)) return;

    const duplicates = customers.filter(other => 
      other.id !== customer.id && (
        other.email.toLowerCase() === customer.email.toLowerCase() ||
        (other.phone && customer.phone && other.phone === customer.phone) ||
        (other.company && customer.company && 
         other.company.toLowerCase() === customer.company.toLowerCase() &&
         other.name.toLowerCase() === customer.name.toLowerCase())
      )
    );

    if (duplicates.length > 0) {
      const group = [customer, ...duplicates];
      duplicateGroups.push(group);
      group.forEach(c => processed.add(c.id));
    } else {
      processed.add(customer.id);
    }
  });

  return duplicateGroups;
};

// Merge duplicate customer records
export const mergeDuplicateCustomers = (duplicates: UnifiedCustomer[]): UnifiedCustomer => {
  if (duplicates.length === 0) throw new Error('No customers to merge');
  if (duplicates.length === 1) return duplicates[0];

  // Prioritize CRM data, then most recent sales data
  const sorted = duplicates.sort((a, b) => {
    if (a.data_source === 'crm' && b.data_source !== 'crm') return -1;
    if (b.data_source === 'crm' && a.data_source !== 'crm') return 1;
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });

  const primary = sorted[0];
  const others = sorted.slice(1);

  // Merge data from all records
  const merged: UnifiedCustomer = {
    ...primary,
    
    // Take the best contact info
    name: primary.name || others.find(o => o.name)?.name || '',
    primary_contact_name: primary.primary_contact_name || others.find(o => o.primary_contact_name)?.primary_contact_name,
    email: primary.email || others.find(o => o.email)?.email || '',
    phone: primary.phone || others.find(o => o.phone)?.phone,
    company: primary.company || others.find(o => o.company)?.company,
    
    // Merge tags and engagement history
    tags: [...new Set([...primary.tags, ...others.flatMap(o => o.tags)])],
    engagement_history: [
      ...primary.engagement_history,
      ...others.flatMap(o => o.engagement_history)
    ].sort((a, b) => new Date(b.date || b.created_at).getTime() - new Date(a.date || a.created_at).getTime()),
    
    // Take highest values
    score: Math.max(primary.score, ...others.map(o => o.score)),
    ai_score: Math.max(primary.ai_score, ...others.map(o => o.ai_score)),
    value: Math.max(primary.value, ...others.map(o => o.value)),
    
    // Take most recent activity dates
    last_contacted: [primary.last_contacted, ...others.map(o => o.last_contacted)]
      .filter(Boolean)
      .sort()
      .reverse()[0],
    
    // Mark as unified
    data_source: 'unified',
    crm_client_id: duplicates.find(d => d.data_source === 'crm')?.crm_client_id,
    sales_lead_id: duplicates.find(d => d.data_source === 'sales')?.sales_lead_id,
  };

  return merged;
};