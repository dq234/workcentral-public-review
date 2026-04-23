import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { HubMaintenanceRequest } from '@/types/hub-operations';
import { toast } from 'sonner';

export const useHubMaintenanceRequests = () => {
  const queryClient = useQueryClient();

  // Get maintenance requests
  const getMaintenanceRequests = (
    coworkingSpaceId?: string,
    status?: string,
    priority?: string
  ) => {
    return useQuery({
      queryKey: ['hub-maintenance', coworkingSpaceId, status, priority],
      queryFn: async () => {
        let query = supabase
          .from('hub_maintenance_requests')
          .select('*')
          .order('reported_at', { ascending: false });

        if (coworkingSpaceId) {
          query = query.eq('coworking_space_id', coworkingSpaceId);
        }
        if (status) {
          query = query.eq('status', status);
        }
        if (priority) {
          query = query.eq('priority', priority);
        }

        const { data, error } = await query;
        if (error) throw error;
        return data as HubMaintenanceRequest[];
      },
    });
  };

  // Create maintenance request
  const createRequest = useMutation({
    mutationFn: async (request: Partial<HubMaintenanceRequest>) => {
      const { data, error } = await supabase
        .from('hub_maintenance_requests')
        .insert({
          coworking_space_id: request.coworking_space_id!,
          workspace_id: request.workspace_id,
          title: request.title!,
          description: request.description,
          category: request.category || 'general',
          priority: request.priority || 'medium',
          cost_estimate_ngn: request.cost_estimate_ngn,
          vendor_name: request.vendor_name,
        } as any)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hub-maintenance'] });
      toast.success('Maintenance request created');
    },
    onError: (error: Error) => {
      toast.error('Failed to create request', { description: error.message });
    },
  });

  // Update maintenance request
  const updateRequest = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<HubMaintenanceRequest> & { id: string }) => {
      const { data, error } = await supabase
        .from('hub_maintenance_requests')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hub-maintenance'] });
      toast.success('Maintenance request updated');
    },
    onError: (error: Error) => {
      toast.error('Failed to update request', { description: error.message });
    },
  });

  // Resolve maintenance request
  const resolveRequest = useMutation({
    mutationFn: async ({ id, resolution_notes, actual_cost_ngn }: {
      id: string;
      resolution_notes?: string;
      actual_cost_ngn?: number;
    }) => {
      const { data, error } = await supabase
        .from('hub_maintenance_requests')
        .update({
          status: 'resolved',
          resolved_at: new Date().toISOString(),
          resolution_notes,
          actual_cost_ngn,
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hub-maintenance'] });
      toast.success('Request marked as resolved');
    },
    onError: (error: Error) => {
      toast.error('Failed to resolve request', { description: error.message });
    },
  });

  // Get stats
  const getMaintenanceStats = (coworkingSpaceId?: string) => {
    return useQuery({
      queryKey: ['hub-maintenance-stats', coworkingSpaceId],
      queryFn: async () => {
        let query = supabase
          .from('hub_maintenance_requests')
          .select('status, priority, actual_cost_ngn, category');

        if (coworkingSpaceId) {
          query = query.eq('coworking_space_id', coworkingSpaceId);
        }

        const { data, error } = await query;
        if (error) throw error;

        const stats = {
          total: data.length,
          open: data.filter(r => r.status === 'open').length,
          inProgress: data.filter(r => r.status === 'in_progress').length,
          resolved: data.filter(r => r.status === 'resolved' || r.status === 'closed').length,
          urgent: data.filter(r => r.priority === 'urgent').length,
          totalCost: data.reduce((sum, r) => sum + (r.actual_cost_ngn || 0), 0),
          byCategory: data.reduce((acc, r) => {
            acc[r.category] = (acc[r.category] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
        };

        return stats;
      },
    });
  };

  return {
    getMaintenanceRequests,
    createRequest,
    updateRequest,
    resolveRequest,
    getMaintenanceStats,
  };
};
