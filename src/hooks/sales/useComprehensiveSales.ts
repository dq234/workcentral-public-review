import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useToast } from '@/hooks/use-toast';

export interface SalesLead {
  id: string;
  workspace_id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  job_title?: string;
  lead_source?: string;
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
  temperature: 'cold' | 'warm' | 'hot';
  ai_score?: number;
  lead_value?: number;
  notes?: string;
  tags?: string[];
  assigned_to?: string;
  last_contact_date?: string;
  next_follow_up?: string;
  converted_at?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface SalesActivity {
  id: string;
  workspace_id: string;
  deal_id?: string;
  lead_id?: string;
  activity_type: 'call' | 'email' | 'meeting' | 'demo' | 'proposal' | 'follow_up' | 'task';
  subject: string;
  description?: string;
  outcome?: string;
  duration_minutes?: number;
  scheduled_at?: string;
  completed_at?: string;
  assigned_to?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SalesDeal {
  id: string;
  workspace_id: string;
  lead_id?: string;
  client_contact_id?: string;
  client_name: string;
  deal_name: string;
  deal_value: number;
  currency: string;
  stage: string;
  status: 'active' | 'won' | 'lost' | 'on_hold';
  probability: number;
  ai_win_probability?: number;
  expected_close_date?: string;
  actual_close_date?: string;
  assigned_to?: string;
  description?: string;
  notes?: string;
  tags?: string[];
  activities?: any;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface SalesMetrics {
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

export const useComprehensiveSales = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch sales metrics
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['sales-metrics', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return null;

      const { data, error } = await supabase.rpc('get_sales_metrics_safe', {
        p_workspace_id: activeWorkspace.id
      });

      if (error) {
        console.error('Error fetching sales metrics:', error);
        return {
          total_leads: 0,
          hot_leads: 0,
          total_deals: 0,
          total_value: 0,
          won_deals: 0,
          active_pipeline: 0,
          conversion_rate: 0,
          avg_deal_size: 0,
          activities_count: 0,
          win_rate: 0
        };
      }

      // Handle different response types and ensure all required properties exist
      if (typeof data === 'object' && data !== null && !Array.isArray(data)) {
        const metrics = data as any;
        return {
          total_leads: metrics.total_leads || 0,
          hot_leads: metrics.hot_leads || 0,
          total_deals: metrics.total_deals || 0,
          total_value: metrics.total_value || 0,
          won_deals: metrics.won_deals || 0,
          active_pipeline: metrics.active_pipeline || 0,
          conversion_rate: metrics.conversion_rate || 0,
          avg_deal_size: metrics.avg_deal_size || 0,
          activities_count: metrics.activities_count || 0,
          win_rate: metrics.win_rate || 0
        } as SalesMetrics;
      }
      
      return {
        total_leads: 0,
        hot_leads: 0,
        total_deals: 0,
        total_value: 0,
        won_deals: 0,
        active_pipeline: 0,
        conversion_rate: 0,
        avg_deal_size: 0,
        activities_count: 0,
        win_rate: 0
      };
    },
    enabled: !!activeWorkspace?.id,
  });

  // Fetch sales leads
  const { data: leads, isLoading: leadsLoading } = useQuery({
    queryKey: ['sales-leads', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) {
        return [];
      }

      const { data, error } = await supabase
        .from('sales_leads')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching sales leads:', error);
        return [];
      }

      return data as SalesLead[];
    },
    enabled: !!activeWorkspace?.id,
  });

  // Fetch sales deals
  const { data: deals, isLoading: dealsLoading } = useQuery({
    queryKey: ['sales-deals', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) {
        return [];
      }

      const { data, error } = await supabase
        .from('unified_deals')
        .select(`
          *,
          lead:sales_leads(name, email, company),
          client:crm_master_clients(company_name, primary_contact_name)
        `)
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching sales deals:', error);
        return [];
      }

      return data as SalesDeal[];
    },
    enabled: !!activeWorkspace?.id,
  });

  // Fetch sales activities
  const { data: activities, isLoading: activitiesLoading } = useQuery({
    queryKey: ['sales-activities', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) {
        return [];
      }

      const { data, error } = await supabase
        .from('sales_activities')
        .select(`
          *,
          deal:unified_deals(deal_name, client_name),
          lead:sales_leads(name, company)
        `)
        .eq('workspace_id', activeWorkspace.id)
        .order('scheduled_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Error fetching sales activities:', error);
        return [];
      }

      return data as SalesActivity[];
    },
    enabled: !!activeWorkspace?.id,
  });

  // Create lead mutation
  const createLeadMutation = useMutation({
    mutationFn: async (leadData: Omit<SalesLead, 'id' | 'created_at' | 'updated_at' | 'workspace_id' | 'created_by'>) => {
      if (!activeWorkspace?.id || !user?.id) {
        throw new Error('No active workspace or user');
      }

      const { data, error } = await supabase
        .from('sales_leads')
        .insert({
          workspace_id: activeWorkspace.id,
          created_by: user.id,
          ...leadData,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-leads'] });
      queryClient.invalidateQueries({ queryKey: ['sales-metrics'] });
      toast({
        title: 'Lead Created',
        description: 'The sales lead has been created successfully.',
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
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<SalesLead> }) => {
      const { data, error } = await supabase
        .from('sales_leads')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-leads'] });
      queryClient.invalidateQueries({ queryKey: ['sales-metrics'] });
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

  // Create deal mutation
  const createDealMutation = useMutation({
    mutationFn: async (dealData: Omit<SalesDeal, 'id' | 'created_at' | 'updated_at' | 'workspace_id' | 'created_by'>) => {
      if (!activeWorkspace?.id || !user?.id) {
        throw new Error('No active workspace or user');
      }

      const { data, error } = await supabase
        .from('unified_deals')
        .insert({
          workspace_id: activeWorkspace.id,
          created_by: user.id,
          ...dealData,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-deals'] });
      queryClient.invalidateQueries({ queryKey: ['sales-metrics'] });
      toast({
        title: 'Deal Created',
        description: 'The sales deal has been created successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Create Deal',
        description: 'There was an error creating the deal.',
        variant: 'destructive',
      });
      console.error('Create deal error:', error);
    },
  });

  // Update deal mutation
  const updateDealMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<SalesDeal> }) => {
      const { data, error } = await supabase
        .from('unified_deals')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-deals'] });
      queryClient.invalidateQueries({ queryKey: ['sales-metrics'] });
      toast({
        title: 'Deal Updated',
        description: 'The deal has been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Update Deal',
        description: 'There was an error updating the deal.',
        variant: 'destructive',
      });
      console.error('Update deal error:', error);
    },
  });

  // Create activity mutation
  const createActivityMutation = useMutation({
    mutationFn: async (activityData: Omit<SalesActivity, 'id' | 'created_at' | 'updated_at' | 'workspace_id' | 'created_by'>) => {
      if (!activeWorkspace?.id || !user?.id) {
        throw new Error('No active workspace or user');
      }

      const { data, error } = await supabase
        .from('sales_activities')
        .insert({
          workspace_id: activeWorkspace.id,
          created_by: user.id,
          ...activityData,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-activities'] });
      toast({
        title: 'Activity Logged',
        description: 'The sales activity has been logged successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Log Activity',
        description: 'There was an error logging the activity.',
        variant: 'destructive',
      });
      console.error('Create activity error:', error);
    },
  });

  // Utility functions
  const getLeadsByStatus = (status: string) => {
    return leads?.filter(lead => lead.status === status) || [];
  };

  const getLeadsByTemperature = (temperature: string) => {
    return leads?.filter(lead => lead.temperature === temperature) || [];
  };

  const getDealsByStage = (stage: string) => {
    return deals?.filter(deal => deal.stage === stage) || [];
  };

  const getDealsByStatus = (status: string) => {
    return deals?.filter(deal => deal.status === status) || [];
  };

  const getActiveDealValue = () => {
    return deals?.filter(deal => deal.status === 'active').reduce((sum, deal) => sum + deal.deal_value, 0) || 0;
  };

  const getWonDealValue = () => {
    return deals?.filter(deal => deal.status === 'won').reduce((sum, deal) => sum + deal.deal_value, 0) || 0;
  };

  const getConversionRate = () => {
    const totalLeads = leads?.length || 0;
    const convertedLeads = leads?.filter(lead => lead.status === 'converted').length || 0;
    return totalLeads > 0 ? (convertedLeads / totalLeads) * 100 : 0;
  };

  const getUpcomingActivities = () => {
    const now = new Date();
    return activities?.filter(activity => 
      activity.scheduled_at && 
      new Date(activity.scheduled_at) > now &&
      !activity.completed_at
    ).slice(0, 10) || [];
  };

  const isLoading = metricsLoading || leadsLoading || dealsLoading || activitiesLoading;

  return {
    // Data
    metrics: metrics || {
      total_leads: 0,
      hot_leads: 0,
      total_deals: 0,
      total_value: 0,
      won_deals: 0,
      active_pipeline: 0,
      conversion_rate: 0,
      avg_deal_size: 0,
      activities_count: 0,
      win_rate: 0
    },
    leads: leads || [],
    deals: deals || [],
    activities: activities || [],
    
    // Loading states
    isLoading,
    isCreatingLead: createLeadMutation.isPending,
    isUpdatingLead: updateLeadMutation.isPending,
    isCreatingDeal: createDealMutation.isPending,
    isUpdatingDeal: updateDealMutation.isPending,
    isCreatingActivity: createActivityMutation.isPending,
    
    // Mutations
    createLead: createLeadMutation.mutateAsync,
    updateLead: updateLeadMutation.mutateAsync,
    createDeal: createDealMutation.mutateAsync,
    updateDeal: updateDealMutation.mutateAsync,
    createActivity: createActivityMutation.mutateAsync,
    
    // Utility functions
    getLeadsByStatus,
    getLeadsByTemperature,
    getDealsByStage,
    getDealsByStatus,
    getActiveDealValue,
    getWonDealValue,
    getConversionRate,
    getUpcomingActivities,
  };
};