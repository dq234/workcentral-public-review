import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export const useCampaignManagement = () => {
  const { activeWorkspaceId } = useTenantIsolation();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: campaigns = [], isLoading } = useQuery({
    queryKey: ['marketing-campaigns', activeWorkspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('marketing_campaigns')
        .select('*')
        .eq('workspace_id', activeWorkspaceId!)
        .order('created_at', { ascending: false });
      if (error) { console.error('Error fetching campaigns:', error); return []; }
      return data;
    },
    enabled: !!activeWorkspaceId,
  });

  const createCampaign = useMutation({
    mutationFn: async (data: { name: string; campaign_type: string; description?: string; budget?: number; start_date?: string; end_date?: string }) => {
      const { data: result, error } = await supabase
        .from('marketing_campaigns')
        .insert({
          ...data,
          workspace_id: activeWorkspaceId!,
          created_by: user?.id!,
          campaign_data: {},
        })
        .select()
        .single();
      if (error) throw error;
      return result;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['marketing-campaigns'] }); toast.success('Campaign created'); },
    onError: () => toast.error('Failed to create campaign'),
  });

  const updateCampaignStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from('marketing_campaigns').update({ status }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['marketing-campaigns'] }); toast.success('Status updated'); },
    onError: () => toast.error('Failed to update status'),
  });

  return { campaigns, isLoading, createCampaign, updateCampaignStatus };
};
