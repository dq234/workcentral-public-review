import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenant } from '@/contexts/TenantContext';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export interface CRMAccount {
  id: string;
  tenant_id: string;
  name: string;
  phone: string | null;
  website: string | null;
  domain: string | null;
  industry: string | null;
  size: string | null;
  annual_revenue: number | null;
  employee_count: number | null;
  health_score: number | null;
  lifecycle_stage: string | null;
  owner_id: string | null;
  billing_address: any;
  shipping_address: any;
  is_active: boolean | null;
  external_id: string | null;
  external_source: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export const useCRMAccounts = () => {
  const { tenantId } = useTenant();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: accounts = [], isLoading } = useQuery({
    queryKey: ['crm-accounts', tenantId],
    queryFn: async () => {
      if (!tenantId) return [];
      const { data, error } = await supabase
        .from('crm_accounts')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false });
      if (error) {
        console.error('Error fetching CRM accounts:', error);
        return [];
      }
      return (data || []) as CRMAccount[];
    },
    enabled: !!tenantId,
  });

  const createAccountMutation = useMutation({
    mutationFn: async (account: Partial<CRMAccount>) => {
      if (!tenantId) throw new Error('No tenant');
      const { data, error } = await supabase
        .from('crm_accounts')
        .insert({
          name: account.name || '',
          tenant_id: tenantId,
          owner_id: user?.id || null,
          phone: account.phone || null,
          website: account.website || null,
          domain: account.domain || null,
          industry: account.industry || null,
          size: account.size || null,
          annual_revenue: account.annual_revenue ?? null,
          employee_count: account.employee_count ?? null,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-accounts'] });
      toast({ title: 'Account Created', description: 'CRM account created successfully.' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to create account.', variant: 'destructive' });
    },
  });

  const updateAccountMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<CRMAccount> }) => {
      const { data, error } = await supabase
        .from('crm_accounts')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-accounts'] });
      toast({ title: 'Account Updated' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to update account.', variant: 'destructive' });
    },
  });

  return {
    accounts,
    isLoading,
    createAccount: createAccountMutation.mutateAsync,
    updateAccount: updateAccountMutation.mutateAsync,
    isCreating: createAccountMutation.isPending,
    isUpdating: updateAccountMutation.isPending,
  };
};
