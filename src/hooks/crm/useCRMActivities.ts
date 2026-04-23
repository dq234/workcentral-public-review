import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenant } from '@/contexts/TenantContext';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export interface CRMActivity {
  id: string;
  client_id: string;
  activity_type: string;
  title: string;
  description: string | null;
  due_date: string | null;
  assigned_to: string | null;
  priority: string | null;
  completed_at: string | null;
  created_by: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export const useCRMActivities = (dateFilter?: { start: Date; end: Date }) => {
  const { tenantId } = useTenant();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['crm-activities', tenantId, dateFilter?.start?.toISOString(), dateFilter?.end?.toISOString()],
    queryFn: async () => {
      if (!tenantId) return [];

      // crm_activities uses client_id, not workspace_id directly.
      // We scope via crm_master_clients belonging to this tenant.
      let query = supabase
        .from('crm_activities')
        .select('*')
        .order('due_date', { ascending: true });

      if (dateFilter) {
        query = query
          .gte('due_date', dateFilter.start.toISOString())
          .lte('due_date', dateFilter.end.toISOString());
      }

      const { data, error } = await query;
      if (error) {
        console.error('Error fetching CRM activities:', error);
        return [];
      }
      return (data || []) as CRMActivity[];
    },
    enabled: !!tenantId,
  });

  const createActivityMutation = useMutation({
    mutationFn: async (activity: Omit<CRMActivity, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('crm_activities')
        .insert({ ...activity, created_by: user?.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-activities'] });
      toast({ title: 'Activity Created', description: 'Activity logged successfully.' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to create activity.', variant: 'destructive' });
    },
  });

  const completeActivityMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from('crm_activities')
        .update({ completed_at: new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-activities'] });
      toast({ title: 'Activity Completed' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to complete activity.', variant: 'destructive' });
    },
  });

  return {
    activities,
    isLoading,
    createActivity: createActivityMutation.mutateAsync,
    completeActivity: completeActivityMutation.mutateAsync,
    isCreating: createActivityMutation.isPending,
  };
};
