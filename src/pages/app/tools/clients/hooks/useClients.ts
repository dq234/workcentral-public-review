import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { toast } from 'sonner';

export interface ClientData {
  id: string;
  company_name: string;
  primary_contact_name?: string;
  email?: string;
  phone?: string;
  address?: any;
  tax_id?: string;
  country?: string;
  is_active?: boolean;
  created_at: string;
  updated_at?: string;
  workspace_id?: string;
  created_by?: string;
  currency: string;
  credit_limit: number;
  payment_terms?: string;
  lifecycle_stage?: string;
  annual_revenue?: number;
  assigned_to?: string;
  churn_risk?: string;
  client_data?: any;
  company_size?: string;
  industry?: string;
  last_contact_date?: string;
  notes?: string;
  priority?: string;
  referral_source?: string;
  renewal_date?: string;
  tags?: string[];
  total_value?: number;
}

export type FilterType = 'all' | 'business' | 'individual';
export type FilterStatus = 'all' | 'active' | 'inactive';

export interface ClientStats {
  totalClients: number;
  activeClients: number;
  inactiveClients: number;
  businessClients: number;
  individualClients: number;
  totalRevenue: number;
  averageClientValue: number;
  newThisMonth: number;
  averageRevenue: number;
  total: number;
  active: number;
  inactive: number;
  business: number;
  individual: number;
  totalReceivables: number;
  averageCreditLimit: number;
}

export const useClients = () => {
  const { user } = useAuth();
  const { activeWorkspaceId } = useTenantIsolation();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<keyof ClientData>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ['clients', activeWorkspaceId],
    queryFn: async () => {
      let query = supabase
        .from('crm_master_clients')
        .select('*')
        .order('created_at', { ascending: false });

      if (activeWorkspaceId) {
        query = query.eq('workspace_id', activeWorkspaceId);
      }

      const { data, error } = await query;
      if (error) throw error;

      return (data || []).map((c: any) => ({
        id: c.id,
        company_name: c.company_name,
        primary_contact_name: c.primary_contact_name,
        email: c.primary_contact_email,
        phone: c.primary_contact_phone,
        is_active: c.is_active,
        created_at: c.created_at,
        updated_at: c.updated_at,
        workspace_id: c.workspace_id,
        currency: 'USD',
        credit_limit: 0,
        lifecycle_stage: c.lifecycle_stage,
        annual_revenue: c.annual_revenue,
        assigned_to: c.assigned_to,
        priority: c.priority,
        tags: c.tags,
        total_value: c.annual_revenue || 0,
      })) as ClientData[];
    },
    enabled: !!user,
  });

  const filteredClients = useMemo(() => {
    let filtered = clients.filter(client => {
      const matchesSearch = !searchQuery ||
        client.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.primary_contact_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.email?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === 'all' ||
        (filterStatus === 'active' && client.is_active) ||
        (filterStatus === 'inactive' && !client.is_active);
      return matchesSearch && matchesStatus;
    });

    filtered.sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      if (aValue === bValue) return 0;
      const comparison = aValue! < bValue! ? -1 : 1;
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [clients, searchQuery, sortField, sortOrder, filterType, filterStatus]);

  const clientStats: ClientStats = useMemo(() => {
    const activeClients = clients.filter(c => c.is_active).length;
    const inactiveClients = clients.length - activeClients;
    const totalRevenue = clients.reduce((sum, c) => sum + (c.total_value || 0), 0);
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const newThisMonth = clients.filter(c => new Date(c.created_at) >= monthStart).length;

    return {
      totalClients: clients.length, activeClients, inactiveClients,
      businessClients: clients.length, individualClients: 0,
      totalRevenue, averageClientValue: clients.length > 0 ? totalRevenue / clients.length : 0,
      newThisMonth, averageRevenue: clients.length > 0 ? totalRevenue / clients.length : 0,
      total: clients.length, active: activeClients, inactive: inactiveClients,
      business: clients.length, individual: 0,
      totalReceivables: totalRevenue,
      averageCreditLimit: clients.length > 0 ? clients.reduce((s, c) => s + (c.credit_limit || 0), 0) / clients.length : 0,
    };
  }, [clients]);

  const handleSort = (field: keyof ClientData) => {
    if (field === sortField) setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortOrder('asc'); }
  };

  const addClientMutation = useMutation({
    mutationFn: async (data: Partial<ClientData>) => {
      const { error } = await supabase.from('crm_master_clients').insert({
        company_name: data.company_name || '',
        primary_contact_name: data.primary_contact_name,
        primary_contact_email: data.email,
        primary_contact_phone: data.phone,
        lifecycle_stage: data.lifecycle_stage || 'prospect',
        priority: data.priority || 'medium',
        workspace_id: activeWorkspaceId || '',
        is_active: true,
      });
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['clients'] }); toast.success('Client added'); },
    onError: () => toast.error('Failed to add client'),
  });

  const updateClientMutation = useMutation({
    mutationFn: async (data: ClientData) => {
      const { error } = await supabase.from('crm_master_clients').update({
        company_name: data.company_name,
        primary_contact_name: data.primary_contact_name,
        primary_contact_email: data.email,
        primary_contact_phone: data.phone,
        is_active: data.is_active,
      }).eq('id', data.id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['clients'] }); toast.success('Client updated'); },
    onError: () => toast.error('Failed to update client'),
  });

  const deleteClientMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('crm_master_clients').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['clients'] }); toast.success('Client deleted'); },
    onError: () => toast.error('Failed to delete client'),
  });

  return {
    clients, filteredClients, isLoading, searchQuery, setSearchQuery,
    sortField, sortOrder, handleSort, filterType, setFilterType,
    filterStatus, setFilterStatus, clientStats,
    addClientMutation, updateClientMutation, deleteClientMutation,
    isDeleting: deleteClientMutation.isPending,
  };
};
