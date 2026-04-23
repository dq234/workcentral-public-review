import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

export interface CRMContact {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role?: string;
  title?: string;
  department?: string;
  is_primary: boolean;
  consent_flags?: Record<string, any>;
  lead_source?: string;
  lifecycle_stage?: string;
  account_id?: string;
  created_at: string;
  updated_at: string;
}

export const useCRMContacts = () => {
  const { activeWorkspaceId } = useTenantIsolation();

  return useQuery({
    queryKey: ['crm-contacts', activeWorkspaceId],
    queryFn: async () => {
      if (!activeWorkspaceId) return [];
      
      const { data, error } = await supabase
        .from('crm_contacts')
        .select('*')
        .eq('tenant_id', activeWorkspaceId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!activeWorkspaceId,
  });
};

export const useCreateCRMContact = () => {
  const queryClient = useQueryClient();
  const { activeWorkspaceId } = useTenantIsolation();
  
  return useMutation({
    mutationFn: async (contactData: Omit<CRMContact, 'id' | 'created_at' | 'updated_at'>) => {
      if (!activeWorkspaceId) throw new Error('No active workspace');
      
      const { data, error } = await supabase
        .from('crm_contacts')
        .insert([{
          ...contactData,
          tenant_id: activeWorkspaceId,
        }])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast.success('Contact created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create contact: ' + error.message);
    },
  });
};

export const useUpdateCRMContact = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<CRMContact> }) => {
      const { data, error } = await supabase
        .from('crm_contacts')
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
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast.success('Contact updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update contact: ' + error.message);
    },
  });
};

export const useDeleteCRMContact = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (contactId: string) => {
      const { error } = await supabase
        .from('crm_contacts')
        .delete()
        .eq('id', contactId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast.success('Contact deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete contact: ' + error.message);
    },
  });
};