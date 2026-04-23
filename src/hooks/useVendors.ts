import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { toast } from 'sonner';

export interface Vendor {
  id: string;
  vendor_name: string;
  contact_email: string | null;
  contact_phone: string | null;
  tax_id: string | null;
  payment_terms: string | null;
  address: any;
  notes: string | null;
  is_active: boolean | null;
  workspace_id: string;
  created_at: string | null;
  updated_at: string | null;
}

export interface VendorFormData {
  vendor_name: string;
  contact_email?: string;
  contact_phone?: string;
  tax_id?: string;
  payment_terms?: string;
  address?: any;
  notes?: string;
  is_active?: boolean;
}

export function useVendors() {
  const { activeWorkspaceId } = useTenantIsolation();
  const queryClient = useQueryClient();

  const vendorsQuery = useQuery({
    queryKey: ['finance-vendors', activeWorkspaceId],
    queryFn: async () => {
      if (!activeWorkspaceId) return [];
      const { data, error } = await supabase
        .from('finance_vendors')
        .select('*')
        .eq('workspace_id', activeWorkspaceId)
        .order('vendor_name');
      if (error) throw error;
      return data as Vendor[];
    },
    enabled: !!activeWorkspaceId,
  });

  const createVendor = useMutation({
    mutationFn: async (form: VendorFormData) => {
      if (!activeWorkspaceId) throw new Error('No workspace');
      const { data, error } = await supabase
        .from('finance_vendors')
        .insert({ ...form, workspace_id: activeWorkspaceId })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['finance-vendors'] });
      toast.success('Vendor created');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateVendor = useMutation({
    mutationFn: async ({ id, ...form }: VendorFormData & { id: string }) => {
      const { data, error } = await supabase
        .from('finance_vendors')
        .update(form)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['finance-vendors'] });
      toast.success('Vendor updated');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteVendor = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('finance_vendors').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['finance-vendors'] });
      toast.success('Vendor deleted');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return {
    vendors: vendorsQuery.data ?? [],
    isLoading: vendorsQuery.isLoading,
    error: vendorsQuery.error,
    createVendor,
    updateVendor,
    deleteVendor,
  };
}
