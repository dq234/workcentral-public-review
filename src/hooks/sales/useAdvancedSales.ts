import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface SalesPipeline {
  id: string;
  name: string;
  stages: PipelineStage[];
  conversion_rates: Record<string, number>;
  avg_deal_size: number;
  sales_cycle_days: number;
  workspace_id: string;
}

export interface PipelineStage {
  id: string;
  name: string;
  order: number;
  probability: number;
  color: string;
  automation_rules: AutomationRule[];
}

export interface AutomationRule {
  id: string;
  trigger_event: string;
  conditions: Record<string, any>;
  actions: Record<string, any>;
  is_active: boolean;
}

export interface Lead {
  id: string;
  email: string;
  name: string;
  company: string;
  lead_score: number;
  qualification_status: 'unqualified' | 'qualified' | 'marketing_qualified' | 'sales_qualified';
  source: string;
  assigned_to: string;
  last_activity: string;
  contact_data: Record<string, any>;
  workspace_id: string;
}

export interface Deal {
  id: string;
  title: string;
  lead_id: string;
  pipeline_stage_id: string;
  value: number;
  probability: number;
  expected_close_date: string;
  actual_close_date?: string;
  assigned_to: string;
  deal_data: Record<string, any>;
  workspace_id: string;
}

export interface SalesActivity {
  id: string;
  type: 'call' | 'email' | 'meeting' | 'demo' | 'proposal' | 'negotiation';
  subject: string;
  description: string;
  scheduled_at: string;
  completed_at?: string;
  lead_id?: string;
  deal_id?: string;
  assigned_to: string;
  outcome: string;
  workspace_id: string;
}

export interface SalesForecasting {
  period: string;
  predicted_revenue: number;
  confidence_level: number;
  best_case: number;
  worst_case: number;
  pipeline_coverage: number;
  deals_by_stage: Record<string, number>;
}

export const useAdvancedSales = (workspaceId?: string) => {
  const { user } = useAuth();
  const [pipelines, setPipelines] = useState<SalesPipeline[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [activities, setActivities] = useState<SalesActivity[]>([]);
  const [forecasting, setForecasting] = useState<SalesForecasting | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch sales pipelines
  const fetchPipelines = async () => {
    try {
      // Use existing unified_deals table instead of non-existent sales_pipelines
      const { data, error } = await supabase
        .from('unified_deals')
        .select('*')
        .eq('workspace_id', workspaceId)
        .limit(1);
      
      if (error) throw error;
      
      // Default pipeline stages — will be replaced by dedicated pipeline table when available
      const defaultPipeline: SalesPipeline = {
        id: 'default-pipeline',
        name: 'Sales Pipeline',
        workspace_id: workspaceId || '',
        stages: [
          { id: 'lead', name: 'Lead', order: 1, probability: 10, color: '#94a3b8', automation_rules: [] },
          { id: 'qualified', name: 'Qualified', order: 2, probability: 25, color: '#60a5fa', automation_rules: [] },
          { id: 'proposal', name: 'Proposal', order: 3, probability: 50, color: '#fbbf24', automation_rules: [] },
          { id: 'negotiation', name: 'Negotiation', order: 4, probability: 75, color: '#f97316', automation_rules: [] },
          { id: 'closed', name: 'Closed Won', order: 5, probability: 100, color: '#22c55e', automation_rules: [] }
        ],
        conversion_rates: {},
        avg_deal_size: 0,
        sales_cycle_days: 0
      };
      
      setPipelines(data?.length ? [defaultPipeline] : []);
    } catch (err) {
      console.error('Error fetching pipelines:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch pipelines');
    }
  };

  // Fetch leads with scoring
  const fetchLeads = async () => {
    try {
      const { data, error } = await supabase
        .from('sales_leads')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('lead_score', { ascending: false });
      
      if (error) throw error;
      
      // Transform data to match Lead interface
      const transformedLeads = data?.map((lead: any) => ({
        ...lead,
        qualification_status: lead.status || 'new',
        last_activity: lead.updated_at,
        contact_data: lead.enrichment_data || {}
      })) || [];
      
      setLeads(transformedLeads);
    } catch (err) {
      console.error('Error fetching leads:', err);
    }
  };

  // Fetch deals
  const fetchDeals = async () => {
    try {
      const { data, error } = await supabase
        .from('unified_deals')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Transform data to match Deal interface
      const transformedDeals = data?.map((deal: any) => ({
        ...deal,
        title: deal.deal_name || 'Untitled Deal',
        value: deal.deal_value || 0,
        deal_data: deal.activities || {}
      })) || [];
      
      setDeals(transformedDeals);
    } catch (err) {
      console.error('Error fetching deals:', err);
    }
  };

  // Fetch sales activities
  const fetchActivities = async () => {
    try {
      const { data, error } = await supabase
        .from('sales_activities')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false })
        .limit(50);
      
      if (error) throw error;
      
      // Transform data to match SalesActivity interface
      const transformedActivities = data?.map((activity: any) => ({
        ...activity,
        type: activity.activity_type || 'call'
      })) || [];
      
      setActivities(transformedActivities);
    } catch (err) {
      console.error('Error fetching activities:', err);
    }
  };

  // Generate sales forecasting
  const generateForecasting = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('sales-forecasting', {
        body: { workspaceId, period: 'quarterly' }
      });
      
      if (error) throw error;
      setForecasting(data);
    } catch (err) {
      console.error('Error generating forecasting:', err);
    }
  };

  // Score lead
  const scoreLead = async (leadId: string, userData: Record<string, any>) => {
    try {
      const { data, error } = await supabase.functions.invoke('lead-scoring', {
        body: { leadId, userData, workspaceId }
      });
      
      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Error scoring lead:', err);
      throw err;
    }
  };

  // Create deal
  const createDeal = async (dealData: Partial<Deal>) => {
    try {
      const { data, error } = await supabase
        .from('unified_deals')
        .insert({
          deal_name: dealData.title || 'New Deal',
          deal_value: dealData.value || 0,
          client_name: 'Client',
          workspace_id: workspaceId,
          assigned_to: user?.id || '',
          status: 'active'
        })
        .select()
        .single();
      
      if (error) throw error;
      await fetchDeals();
      return data;
    } catch (err) {
      console.error('Error creating deal:', err);
      throw err;
    }
  };

  // Update deal stage
  const updateDealStage = async (dealId: string, stageId: string) => {
    try {
      const { data, error } = await supabase
        .from('unified_deals')
        .update({ 
          pipeline_stage_id: stageId,
          updated_at: new Date().toISOString()
        })
        .eq('id', dealId)
        .select()
        .single();
      
      if (error) throw error;
      await fetchDeals();
      return data;
    } catch (err) {
      console.error('Error updating deal stage:', err);
      throw err;
    }
  };

  // Log sales activity
  const logActivity = async (activityData: Partial<SalesActivity>) => {
    try {
      const { data, error } = await supabase
        .from('sales_activities')
        .insert({
          activity_type: activityData.type || 'call',
          subject: activityData.subject || 'Sales Activity',
          description: activityData.description || '',
          workspace_id: workspaceId,
          assigned_to: user?.id || '',
          created_by: user?.id || ''
        })
        .select()
        .single();
      
      if (error) throw error;
      await fetchActivities();
      return data;
    } catch (err) {
      console.error('Error logging activity:', err);
      throw err;
    }
  };

  // Trigger automation
  const triggerAutomation = async (event: string, data: Record<string, any>) => {
    try {
      const { data: result, error } = await supabase.functions.invoke('sales-automation', {
        body: { event, data, workspaceId }
      });
      
      if (error) throw error;
      return result;
    } catch (err) {
      console.error('Error triggering automation:', err);
      throw err;
    }
  };

  useEffect(() => {
    if (workspaceId) {
      setLoading(true);
      Promise.all([
        fetchPipelines(),
        fetchLeads(),
        fetchDeals(),
        fetchActivities(),
        generateForecasting()
      ]).finally(() => setLoading(false));
    }
  }, [workspaceId]);

  return {
    pipelines,
    leads,
    deals,
    activities,
    forecasting,
    loading,
    error,
    scoreLead,
    createDeal,
    updateDealStage,
    logActivity,
    triggerAutomation,
    refetch: () => {
      fetchPipelines();
      fetchLeads();
      fetchDeals();
      fetchActivities();
      generateForecasting();
    }
  };
};