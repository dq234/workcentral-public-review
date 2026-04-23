import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';

export interface SalesLead {
  id: string;
  workspace_id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  lead_score: number;
  ai_score: number;
  status: string;
  source: string;
  tags: any[];
  notes?: string;
  assigned_to?: string;
  created_at: string;
  updated_at: string;
}

export interface SalesDeal {
  id: string;
  workspace_id: string;
  title: string;
  client_name: string;
  value: number;
  probability?: number;
  expected_close_date?: string;
  assigned_to?: string;
  created_at: string;
  updated_at: string;
  // Additional fields from actual schema
  activities?: any;
  ai_win_probability?: number;
  client_contact_id?: string;
  closed_at?: string;
  competitors?: any;
  currency?: string;
  custom_fields?: any;
  deal_type?: string;
  description?: string;
  documents?: any;
  lead_source?: string;
  stage_id?: string;
  tags?: string[];
  won?: boolean;
  created_by?: string;
}

export interface SalesActivity {
  id: string;
  workspace_id: string;
  deal_id?: string;
  lead_id?: string;
  activity_type: string;
  subject: string; // This is the required field, not title
  description?: string;
  completed_at?: string;
  scheduled_at?: string;
  assigned_to?: string;
  created_at: string;
  updated_at: string;
  // Additional fields from actual schema
  duration_minutes?: number;
  outcome?: string;
  priority?: string;
  created_by?: string;
  metadata?: any;
  follow_up_date?: string;
}

// Enhanced Leads Hook with CRUD operations
export const useSalesLeadsEnhanced = () => {
  const { activeWorkspace } = useWorkspace();
  const queryClient = useQueryClient();

  const leadsQuery = useQuery({
    queryKey: ['sales-leads-enhanced', activeWorkspace?.id],
    queryFn: async (): Promise<SalesLead[]> => {
      if (!activeWorkspace?.id) return [];
      
      const { data, error } = await supabase
        .from('sales_leads')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching leads:', error);
        return [];
      }
      
      return data || [];
    },
    enabled: !!activeWorkspace?.id,
    refetchInterval: 30000,
  });

  const createLead = useMutation({
    mutationFn: async (leadData: Partial<SalesLead>) => {
      if (!activeWorkspace?.id) throw new Error('No active workspace');
      
      const { data, error } = await supabase
        .from('sales_leads')
        .insert({
          ...leadData,
          workspace_id: activeWorkspace.id,
          email: leadData.email || 'temp@example.com', // Required field
          name: leadData.name || 'New Lead', // Required field
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-leads-enhanced'] });
      queryClient.invalidateQueries({ queryKey: ['sales-metrics'] });
      toast.success('Lead created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create lead: ' + error.message);
    },
  });

  const updateLead = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<SalesLead> }) => {
      const { data, error } = await supabase
        .from('sales_leads')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-leads-enhanced'] });
      queryClient.invalidateQueries({ queryKey: ['sales-metrics'] });
      toast.success('Lead updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update lead: ' + error.message);
    },
  });

  const deleteLead = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('sales_leads')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-leads-enhanced'] });
      queryClient.invalidateQueries({ queryKey: ['sales-metrics'] });
      toast.success('Lead deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete lead: ' + error.message);
    },
  });

  return {
    leads: leadsQuery.data || [],
    isLoading: leadsQuery.isLoading,
    error: leadsQuery.error,
    createLead,
    updateLead,
    deleteLead,
    refetch: leadsQuery.refetch,
  };
};

// Enhanced Deals Hook with CRUD operations
export const useSalesDealsEnhanced = () => {
  const { activeWorkspace } = useWorkspace();
  const queryClient = useQueryClient();

  const dealsQuery = useQuery({
    queryKey: ['sales-deals-enhanced', activeWorkspace?.id],
    queryFn: async (): Promise<SalesDeal[]> => {
      if (!activeWorkspace?.id) return [];
      
      const { data, error } = await supabase
        .from('sales_deals')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching deals:', error);
        return [];
      }
      
      return data || [];
    },
    enabled: !!activeWorkspace?.id,
    refetchInterval: 30000,
  });

  const createDeal = useMutation({
    mutationFn: async (dealData: Partial<SalesDeal>) => {
      if (!activeWorkspace?.id) throw new Error('No active workspace');
      
      const { data, error } = await supabase
        .from('sales_deals')
        .insert({
          ...dealData,
          workspace_id: activeWorkspace.id,
          title: dealData.title || 'New Deal',
          client_name: dealData.client_name || 'New Client', // Required field
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-deals-enhanced'] });
      queryClient.invalidateQueries({ queryKey: ['sales-metrics'] });
      toast.success('Deal created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create deal: ' + error.message);
    },
  });

  const updateDeal = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<SalesDeal> }) => {
      const { data, error } = await supabase
        .from('sales_deals')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-deals-enhanced'] });
      queryClient.invalidateQueries({ queryKey: ['sales-metrics'] });
      toast.success('Deal updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update deal: ' + error.message);
    },
  });

  const deleteDeal = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('sales_deals')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-deals-enhanced'] });
      queryClient.invalidateQueries({ queryKey: ['sales-metrics'] });
      toast.success('Deal deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete deal: ' + error.message);
    },
  });

  return {
    deals: dealsQuery.data || [],
    isLoading: dealsQuery.isLoading,
    error: dealsQuery.error,
    createDeal,
    updateDeal,
    deleteDeal,
    refetch: dealsQuery.refetch,
  };
};

// Enhanced Activities Hook
export const useSalesActivitiesEnhanced = () => {
  const { activeWorkspace } = useWorkspace();
  const queryClient = useQueryClient();

  const activitiesQuery = useQuery({
    queryKey: ['sales-activities-enhanced', activeWorkspace?.id],
    queryFn: async (): Promise<SalesActivity[]> => {
      if (!activeWorkspace?.id) return [];
      
      const { data, error } = await supabase
        .from('sales_activities')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching activities:', error);
        return [];
      }
      
      return data || [];
    },
    enabled: !!activeWorkspace?.id,
    refetchInterval: 30000,
  });

  const createActivity = useMutation({
    mutationFn: async (activityData: Partial<SalesActivity>) => {
      if (!activeWorkspace?.id) throw new Error('No active workspace');
      
      const { data, error } = await supabase
        .from('sales_activities')
        .insert({
          ...activityData,
          workspace_id: activeWorkspace.id,
          activity_type: activityData.activity_type || 'call', // Required field
          subject: activityData.subject || 'New Activity', // Required field
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-activities-enhanced'] });
      queryClient.invalidateQueries({ queryKey: ['sales-metrics'] });
      toast.success('Activity created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create activity: ' + error.message);
    },
  });

  const updateActivity = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<SalesActivity> }) => {
      const { data, error } = await supabase
        .from('sales_activities')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-activities-enhanced'] });
      queryClient.invalidateQueries({ queryKey: ['sales-metrics'] });
      toast.success('Activity updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update activity: ' + error.message);
    },
  });

  return {
    activities: activitiesQuery.data || [],
    isLoading: activitiesQuery.isLoading,
    error: activitiesQuery.error,
    createActivity,
    updateActivity,
    refetch: activitiesQuery.refetch,
  };
};

// Sales Analytics Hook
export const useSalesAnalytics = () => {
  const { activeWorkspace } = useWorkspace();

  return useQuery({
    queryKey: ['sales-analytics', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return null;

      const { data, error } = await supabase
        .rpc('get_sales_metrics_safe', { p_workspace_id: activeWorkspace.id });

      if (error) {
        console.error('Error fetching sales analytics:', error);
        return null;
      }

      return data;
    },
    enabled: !!activeWorkspace?.id,
    refetchInterval: 60000, // Refresh every minute
  });
};