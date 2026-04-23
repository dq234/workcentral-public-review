import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// Lead hooks
export const useSalesLeads = (workspaceId?: string) => {
  return useQuery({
    queryKey: ['sales-leads', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];
      
      const { data, error } = await supabase
        .from('sales_leads')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!workspaceId,
  });
};

// Client hooks
export const useCRMClients = (workspaceId?: string) => {
  return useQuery({
    queryKey: ['crm-clients', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];
      
      const { data, error } = await supabase
        .from('crm_master_clients')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!workspaceId,
  });
};

// Unified deals hooks
export const useCRMDeals = (workspaceId?: string) => {
  return useQuery({
    queryKey: ['crm-deals', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];
      
      const { data, error } = await supabase
        .from('unified_deals')
        .select(`
          *,
          client:crm_master_clients(company_name, primary_contact_name),
          lead:sales_leads(name, email)
        `)
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!workspaceId,
  });
};

// Create lead mutation
export const useCreateLead = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (leadData: any) => {
      const { data, error } = await supabase
        .from('sales_leads')
        .insert([leadData])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-leads'] });
      toast.success('Lead created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create lead: ' + error.message);
    },
  });
};

// Create client mutation
export const useCreateClient = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (clientData: any) => {
      const { data, error } = await supabase
        .from('crm_master_clients')
        .insert([clientData])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-clients'] });
      toast.success('Client created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create client: ' + error.message);
    },
  });
};

// Create deal mutation
export const useCreateDeal = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (dealData: any) => {
      const { data, error } = await supabase
        .from('unified_deals')
        .insert([dealData])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-deals'] });
      queryClient.invalidateQueries({ queryKey: ['sales-metrics'] });
      toast.success('Deal created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create deal: ' + error.message);
    },
  });
};

// Update deal mutation
export const useUpdateDeal = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const { data, error } = await supabase
        .from('unified_deals')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-deals'] });
      queryClient.invalidateQueries({ queryKey: ['sales-metrics'] });
      toast.success('Deal updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update deal: ' + error.message);
    },
  });
};

// Get CRM metrics using the new unified function
export const useCRMMetrics = (workspaceId?: string) => {
  return useQuery({
    queryKey: ['crm-metrics', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return null;
      
      const { data, error } = await supabase
        .rpc('get_sales_metrics_safe', { p_workspace_id: workspaceId });
      
      if (error) throw error;
      return data;
    },
    enabled: !!workspaceId,
    refetchInterval: 30000,
  });
};