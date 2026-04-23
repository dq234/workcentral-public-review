import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface ClientMaintenanceRequest {
  id: string;
  coworking_space_id: string;
  workspace_id: string | null;
  title: string;
  description: string | null;
  category: 'electrical' | 'plumbing' | 'hvac' | 'furniture' | 'cleaning' | 'security' | 'it' | 'other' | 'general';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'pending_parts' | 'resolved' | 'closed';
  reported_by: string | null;
  resolution_notes: string | null;
  reported_at: string;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateMaintenanceRequestParams {
  coworking_space_id: string;
  title: string;
  description?: string;
  category: ClientMaintenanceRequest['category'];
  priority?: ClientMaintenanceRequest['priority'];
}

export const MAINTENANCE_CATEGORIES = [
  { value: 'electrical', label: 'Electrical Issues', icon: '⚡' },
  { value: 'plumbing', label: 'Plumbing', icon: '🚿' },
  { value: 'hvac', label: 'Air Conditioning / HVAC', icon: '❄️' },
  { value: 'furniture', label: 'Furniture', icon: '🪑' },
  { value: 'cleaning', label: 'Cleaning', icon: '🧹' },
  { value: 'security', label: 'Security', icon: '🔒' },
  { value: 'it', label: 'IT / Internet', icon: '💻' },
  { value: 'other', label: 'Other', icon: '📝' },
] as const;

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low', color: 'text-muted-foreground' },
  { value: 'medium', label: 'Medium', color: 'text-warning' },
  { value: 'high', label: 'High', color: 'text-orange-500' },
  { value: 'urgent', label: 'Urgent', color: 'text-destructive' },
] as const;

export const STATUS_OPTIONS = [
  { value: 'open', label: 'Open', color: 'bg-blue-100 text-blue-800' },
  { value: 'in_progress', label: 'In Progress', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'pending_parts', label: 'Pending Parts', color: 'bg-orange-100 text-orange-800' },
  { value: 'resolved', label: 'Resolved', color: 'bg-green-100 text-green-800' },
  { value: 'closed', label: 'Closed', color: 'bg-muted text-muted-foreground' },
] as const;

export const useClientMaintenanceRequests = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch user's maintenance requests
  const requestsQuery = useQuery({
    queryKey: ['client-maintenance-requests', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('hub_maintenance_requests')
        .select('*')
        .eq('reported_by', user.id)
        .order('reported_at', { ascending: false });

      if (error) throw error;
      return data as ClientMaintenanceRequest[];
    },
    enabled: !!user?.id,
  });

  // Create maintenance request
  const createRequest = useMutation({
    mutationFn: async (params: CreateMaintenanceRequestParams) => {
      if (!user?.id) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('hub_maintenance_requests')
        .insert({
          coworking_space_id: params.coworking_space_id,
          title: params.title,
          description: params.description || null,
          category: params.category,
          priority: params.priority || 'medium',
          status: 'open' as const,
          reported_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['client-maintenance-requests'] });
      toast.success('Maintenance request submitted successfully');
    },
    onError: (error: Error) => {
      toast.error('Failed to submit request', { description: error.message });
    },
  });

  // Get stats
  const stats = requestsQuery.data ? {
    total: requestsQuery.data.length,
    open: requestsQuery.data.filter(r => r.status === 'open').length,
    inProgress: requestsQuery.data.filter(r => r.status === 'in_progress' || r.status === 'pending_parts').length,
    resolved: requestsQuery.data.filter(r => r.status === 'resolved' || r.status === 'closed').length,
  } : { total: 0, open: 0, inProgress: 0, resolved: 0 };

  return {
    requests: requestsQuery.data || [],
    isLoading: requestsQuery.isLoading,
    error: requestsQuery.error,
    stats,
    createRequest: createRequest.mutate,
    isCreating: createRequest.isPending,
  };
};
