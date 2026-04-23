import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';

// Marketing Types
export interface MarketingCampaign {
  id: string;
  workspace_id: string;
  name: string;
  description?: string;
  campaign_type: 'email' | 'social' | 'paid_ads' | 'content' | 'webinar' | 'multi_channel';
  status: 'draft' | 'active' | 'paused' | 'completed' | 'archived';
  budget: number;
  spent_amount: number;
  start_date?: string;
  end_date?: string;
  target_audience: any;
  campaign_data: any;
  metrics: {
    impressions: number;
    clicks: number;
    conversions: number;
    leads: number;
    cost_per_click: number;
    conversion_rate: number;
    roi: number;
  };
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface MarketingLead {
  id: string;
  workspace_id: string;
  campaign_id?: string;
  source: string;
  status: 'new' | 'qualified' | 'converted' | 'lost';
  score: number;
  contact_info: {
    name: string;
    email: string;
    phone?: string;
    company?: string;
    job_title?: string;
  };
  lead_data: any;
  assigned_to?: string;
  created_at: string;
  updated_at: string;
}

export interface MarketingAutomation {
  id: string;
  workspace_id: string;
  name: string;
  description?: string;
  trigger_type: 'email_open' | 'form_submit' | 'page_visit' | 'time_based' | 'behavior';
  trigger_config: any;
  workflow_steps: any[];
  status: 'active' | 'paused' | 'draft';
  execution_count: number;
  success_rate: number;
  created_at: string;
  updated_at: string;
}

export interface MarketingMetrics {
  total_campaigns: number;
  active_campaigns: number;
  total_budget: number;
  total_spent: number;
  budget_utilization: number;
  total_leads: number;
  qualified_leads: number;
  conversion_rate: number;
  average_cost_per_lead: number;
  total_roi: number;
  monthly_leads: number;
  monthly_conversions: number;
  lead_sources: Record<string, number>;
  campaign_performance: Array<{
    campaign_id: string;
    name: string;
    impressions: number;
    clicks: number;
    conversions: number;
    roi: number;
  }>;
}

export const useComprehensiveMarketing = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch marketing metrics
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['marketing-metrics', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return null;

      // For now, calculate metrics from existing data
      // In production, this would use a dedicated metrics function
      const [campaignsData, leadsData] = await Promise.all([
        supabase
          .from('marketing_campaigns')
          .select('*')
          .eq('workspace_id', activeWorkspace.id),
        supabase
          .from('marketing_leads')
          .select('*')
          .eq('workspace_id', activeWorkspace.id)
      ]);

      const campaigns = campaignsData.data || [];
      const leads = leadsData.data || [];

      const totalBudget = campaigns.reduce((sum, c) => sum + (c.budget || 0), 0);
      const totalSpent = campaigns.reduce((sum, c) => sum + (c.spent_amount || 0), 0);
      const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
      const qualifiedLeads = leads.filter(l => l.status === 'qualified').length;
      const convertedLeads = leads.filter(l => l.status === 'converted').length;
      
      // Calculate monthly metrics (current month)
      const currentMonth = new Date().toISOString().slice(0, 7);
      const monthlyLeads = leads.filter(l => l.created_at.startsWith(currentMonth)).length;
      const monthlyConversions = leads.filter(l => 
        l.status === 'converted' && l.updated_at?.startsWith(currentMonth)
      ).length;

      // Lead sources breakdown
      const leadSources: Record<string, number> = {};
      leads.forEach(lead => {
        leadSources[lead.source] = (leadSources[lead.source] || 0) + 1;
      });

      // Campaign performance
      const campaignPerformance = campaigns.map(campaign => {
        const campaignData = campaign.campaign_data as any;
        return {
          campaign_id: campaign.id,
          name: campaign.name,
          impressions: campaignData?.impressions || 0,
          clicks: campaignData?.clicks || 0,
          conversions: campaignData?.conversions || 0,
          roi: campaign.spent_amount > 0 ? 
            ((campaignData?.revenue || 0) - campaign.spent_amount) / campaign.spent_amount * 100 : 0
        };
      });

      const metricsData: MarketingMetrics = {
        total_campaigns: campaigns.length,
        active_campaigns: activeCampaigns,
        total_budget: totalBudget,
        total_spent: totalSpent,
        budget_utilization: totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0,
        total_leads: leads.length,
        qualified_leads: qualifiedLeads,
        conversion_rate: leads.length > 0 ? (convertedLeads / leads.length) * 100 : 0,
        average_cost_per_lead: leads.length > 0 ? totalSpent / leads.length : 0,
        total_roi: totalSpent > 0 ? 
          ((campaigns.reduce((sum, c) => sum + ((c.campaign_data as any)?.revenue || 0), 0) - totalSpent) / totalSpent) * 100 : 0,
        monthly_leads: monthlyLeads,
        monthly_conversions: monthlyConversions,
        lead_sources: leadSources,
        campaign_performance: campaignPerformance
      };

      return metricsData;
    },
    enabled: !!activeWorkspace?.id,
  });

  // Fetch campaigns
  const { data: campaigns, isLoading: campaignsLoading } = useQuery({
    queryKey: ['marketing-campaigns', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];

      const { data, error } = await supabase
        .from('marketing_campaigns')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching campaigns:', error);
        return [];
      }

      // Map database response to our interface
      return (data || []).map(campaign => ({
        id: campaign.id,
        workspace_id: campaign.workspace_id,
        name: campaign.name,
        description: campaign.description,
        campaign_type: campaign.campaign_type as any,
        status: campaign.status as any,
        budget: campaign.budget || 0,
        spent_amount: campaign.spent_amount || 0,
        start_date: campaign.start_date,
        end_date: campaign.end_date,
        target_audience: {
          size: campaign.target_audience_size || 0,
          criteria: {}
        },
        campaign_data: campaign.campaign_data || {},
        metrics: {
          impressions: (campaign.campaign_data as any)?.impressions || 0,
          clicks: (campaign.campaign_data as any)?.clicks || 0,
          conversions: (campaign.campaign_data as any)?.conversions || 0,
          leads: (campaign.campaign_data as any)?.leads || 0,
          cost_per_click: (campaign.campaign_data as any)?.cost_per_click || 0,
          conversion_rate: (campaign.campaign_data as any)?.conversion_rate || 0,
          roi: (campaign.campaign_data as any)?.roi || 0,
        },
        created_by: campaign.created_by,
        created_at: campaign.created_at,
        updated_at: campaign.updated_at
      }));
    },
    enabled: !!activeWorkspace?.id,
  });

  // Fetch leads
  const { data: leads, isLoading: leadsLoading } = useQuery({
    queryKey: ['marketing-leads', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];

      const { data, error } = await supabase
        .from('marketing_leads')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        console.error('Error fetching leads:', error);
        return [];
      }

      // Map database response to our interface
      return (data || []).map(lead => ({
        id: lead.id,
        workspace_id: lead.workspace_id,
        campaign_id: lead.campaign_id,
        source: lead.source,
        status: lead.status as any,
        score: lead.score || 0,
        contact_info: {
          name: `${lead.first_name} ${lead.last_name}`,
          email: lead.email,
          phone: lead.phone,
          company: lead.company,
          job_title: ''
        },
        lead_data: lead.tags || {},
        assigned_to: lead.assigned_to,
        created_at: lead.created_at,
        updated_at: lead.updated_at
      }));
    },
    enabled: !!activeWorkspace?.id,
  });

  // Fetch automation workflows
  const { data: automations, isLoading: automationsLoading } = useQuery({
    queryKey: ['marketing-automations', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];

      const { data, error } = await supabase
        .from('marketing_automation_workflows')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching automations:', error);
        return [];
      }

      return data as MarketingAutomation[];
    },
    enabled: !!activeWorkspace?.id,
  });

  // Create campaign mutation
  const createCampaignMutation = useMutation({
    mutationFn: async (campaignData: {
      name: string;
      description?: string;
      campaign_type: string;
      budget?: number;
      start_date?: string;
      end_date?: string;
      target_audience?: any;
      campaign_data?: any;
    }) => {
      if (!activeWorkspace?.id || !user?.id) {
        throw new Error('No active workspace or user');
      }

      const { data, error } = await supabase
        .from('marketing_campaigns')
        .insert({
          workspace_id: activeWorkspace.id,
          created_by: user.id,
          status: 'draft',
          spent_amount: 0,
          campaign_data: campaignData.campaign_data || {},
          target_audience_size: campaignData.target_audience?.size || 0,
          ...campaignData,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['marketing-campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['marketing-metrics'] });
      toast({
        title: 'Campaign Created',
        description: 'The marketing campaign has been created successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Create Campaign',
        description: 'There was an error creating the campaign.',
        variant: 'destructive',
      });
      console.error('Create campaign error:', error);
    },
  });

  // Update campaign mutation
  const updateCampaignMutation = useMutation({
    mutationFn: async ({ 
      campaignId, 
      updates 
    }: { 
      campaignId: string; 
      updates: Partial<MarketingCampaign> 
    }) => {
      const { data, error } = await supabase
        .from('marketing_campaigns')
        .update(updates)
        .eq('id', campaignId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['marketing-campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['marketing-metrics'] });
      toast({
        title: 'Campaign Updated',
        description: 'The campaign has been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Update Campaign',
        description: 'There was an error updating the campaign.',
        variant: 'destructive',
      });
      console.error('Update campaign error:', error);
    },
  });

  // Create lead mutation
  const createLeadMutation = useMutation({
    mutationFn: async (leadData: {
      source: string;
      contact_info: any;
      campaign_id?: string;
      lead_data?: any;
      score?: number;
    }) => {
      if (!activeWorkspace?.id) {
        throw new Error('No active workspace');
      }

      const { data, error } = await supabase
        .from('marketing_leads')
        .insert({
          workspace_id: activeWorkspace.id,
          email: leadData.contact_info.email,
          first_name: leadData.contact_info.name.split(' ')[0] || '',
          last_name: leadData.contact_info.name.split(' ').slice(1).join(' ') || '',
          company: leadData.contact_info.company || '',
          phone: leadData.contact_info.phone || '',
          source: leadData.source,
          status: 'new',
          score: leadData.score || 0,
          tags: leadData.lead_data || {},
          campaign_id: leadData.campaign_id || '',
          assigned_to: '',
          notes: ''
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['marketing-leads'] });
      queryClient.invalidateQueries({ queryKey: ['marketing-metrics'] });
      toast({
        title: 'Lead Created',
        description: 'The lead has been created successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Create Lead',
        description: 'There was an error creating the lead.',
        variant: 'destructive',
      });
      console.error('Create lead error:', error);
    },
  });

  // Update lead mutation
  const updateLeadMutation = useMutation({
    mutationFn: async ({ 
      leadId, 
      updates 
    }: { 
      leadId: string; 
      updates: Partial<MarketingLead> 
    }) => {
      const { data, error } = await supabase
        .from('marketing_leads')
        .update(updates)
        .eq('id', leadId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['marketing-leads'] });
      queryClient.invalidateQueries({ queryKey: ['marketing-metrics'] });
      toast({
        title: 'Lead Updated',
        description: 'The lead has been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Update Lead',
        description: 'There was an error updating the lead.',
        variant: 'destructive',
      });
      console.error('Update lead error:', error);
    },
  });

  // Create automation mutation
  const createAutomationMutation = useMutation({
    mutationFn: async (automationData: {
      name: string;
      description?: string;
      trigger_type: string;
      trigger_config: any;
      workflow_steps: any[];
    }) => {
      if (!activeWorkspace?.id) {
        throw new Error('No active workspace');
      }

      const { data, error } = await supabase
        .from('marketing_automation_workflows')
        .insert({
          workspace_id: activeWorkspace.id,
          created_by: user?.id || '',
          name: automationData.name,
          description: automationData.description,
          trigger_type: automationData.trigger_type,
          trigger_config: automationData.trigger_config,
          workflow_steps: automationData.workflow_steps,
          status: 'draft',
          execution_count: 0,
          success_rate: 0
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['marketing-automations'] });
      toast({
        title: 'Automation Created',
        description: 'The automation workflow has been created successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Create Automation',
        description: 'There was an error creating the automation.',
        variant: 'destructive',
      });
      console.error('Create automation error:', error);
    },
  });

  // Utility functions
  const getActiveCampaigns = () => {
    return campaigns?.filter(campaign => campaign.status === 'active') || [];
  };

  const getNewLeads = () => {
    return leads?.filter(lead => lead.status === 'new') || [];
  };

  const getQualifiedLeads = () => {
    return leads?.filter(lead => lead.status === 'qualified') || [];
  };

  const getTopPerformingCampaigns = (limit = 5) => {
    return campaigns
      ?.sort((a, b) => (b.metrics?.roi || 0) - (a.metrics?.roi || 0))
      .slice(0, limit) || [];
  };

  const calculateLeadScore = (leadData: any) => {
    let score = 0;
    
    // Email engagement
    if (leadData.email_opens > 5) score += 20;
    if (leadData.email_clicks > 2) score += 30;
    
    // Website behavior
    if (leadData.page_views > 10) score += 15;
    if (leadData.time_on_site > 300) score += 10;
    
    // Demographics
    if (leadData.job_title?.includes('Director') || leadData.job_title?.includes('Manager')) score += 25;
    if (leadData.company_size === 'enterprise') score += 30;
    
    // Actions taken
    if (leadData.downloaded_content) score += 20;
    if (leadData.requested_demo) score += 40;
    if (leadData.viewed_pricing) score += 35;
    
    return Math.min(score, 100);
  };

  // Real-time subscriptions
  useEffect(() => {
    if (!activeWorkspace?.id) return;

    const marketingChannel = supabase
      .channel('marketing-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'marketing_campaigns',
          filter: `workspace_id=eq.${activeWorkspace.id}`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['marketing-campaigns'] });
          queryClient.invalidateQueries({ queryKey: ['marketing-metrics'] });
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'marketing_leads',
          filter: `workspace_id=eq.${activeWorkspace.id}`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['marketing-leads'] });
          queryClient.invalidateQueries({ queryKey: ['marketing-metrics'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(marketingChannel);
    };
  }, [activeWorkspace?.id, queryClient]);

  const isLoading = metricsLoading || campaignsLoading || leadsLoading || automationsLoading;

  return {
    // Data
    metrics: metrics || {
      total_campaigns: 0,
      active_campaigns: 0,
      total_budget: 0,
      total_spent: 0,
      budget_utilization: 0,
      total_leads: 0,
      qualified_leads: 0,
      conversion_rate: 0,
      average_cost_per_lead: 0,
      total_roi: 0,
      monthly_leads: 0,
      monthly_conversions: 0,
      lead_sources: {},
      campaign_performance: []
    },
    campaigns: campaigns || [],
    leads: leads || [],
    automations: automations || [],
    
    // Loading states
    isLoading,
    isCreatingCampaign: createCampaignMutation.isPending,
    isUpdatingCampaign: updateCampaignMutation.isPending,
    isCreatingLead: createLeadMutation.isPending,
    isUpdatingLead: updateLeadMutation.isPending,
    isCreatingAutomation: createAutomationMutation.isPending,
    
    // Actions
    createCampaign: createCampaignMutation.mutate,
    updateCampaign: updateCampaignMutation.mutate,
  createLead: (leadData: {
      source: string;
      contact_info: {
        name: string;
        email: string;
        phone?: string;
        company?: string;
      };
      campaign_id?: string;
      lead_data?: any;
      score?: number;
    }) => createLeadMutation.mutate(leadData),
    updateLead: updateLeadMutation.mutate,
    createAutomation: createAutomationMutation.mutate,
    
    // Utilities
    getActiveCampaigns,
    getNewLeads,
    getQualifiedLeads,
    getTopPerformingCampaigns,
    calculateLeadScore,
  };
};