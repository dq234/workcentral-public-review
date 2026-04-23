import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useToast } from '@/hooks/use-toast';

export interface WorkspaceUsageMetric {
  id: string;
  workspace_id: string;
  usage_date: string;
  resource_type: string;
  usage_count: number;
  limit_count: number;
  overage_count: number;
  metadata: Record<string, any>;
}

export const useWorkspaceUsage = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: usageMetrics, isLoading, error } = useQuery({
    queryKey: ['workspace-usage', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return null;

      const { data, error } = await supabase
        .from('workspace_usage')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .eq('usage_date', new Date().toISOString().split('T')[0])
        .order('resource_type');

      if (error) {
        console.error('Error fetching workspace usage:', error);
        throw error;
      }

      return data as WorkspaceUsageMetric[];
    },
    enabled: !!activeWorkspace?.id,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const updateUsageMutation = useMutation({
    mutationFn: async ({ resourceType, increment = 1 }: { resourceType: string; increment?: number }) => {
      if (!activeWorkspace?.id) throw new Error('No active workspace');

      // Track usage in analytics instead
      const { data, error } = await supabase
        .from('analytics_events')
        .insert({
          workspace_id: activeWorkspace.id,
          event_type: 'resource_usage',
          event_data: { resource_type: resourceType, increment }
        });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace-usage'] });
    },
    onError: (error) => {
      toast({
        title: 'Usage Update Failed',
        description: 'Failed to update usage metrics',
        variant: 'destructive',
      });
      console.error('Usage update error:', error);
    },
  });

  const getUsagePercentage = (resourceType: string) => {
    const metric = usageMetrics?.find(m => m.resource_type === resourceType);
    if (!metric || metric.limit_count === 0) return 0;
    return Math.round((metric.usage_count / metric.limit_count) * 100);
  };

  const isOverLimit = (resourceType: string) => {
    const metric = usageMetrics?.find(m => m.resource_type === resourceType);
    return metric ? metric.usage_count > metric.limit_count : false;
  };

  const getRemainingQuota = (resourceType: string) => {
    const metric = usageMetrics?.find(m => m.resource_type === resourceType);
    if (!metric) return 0;
    return Math.max(0, metric.limit_count - metric.usage_count);
  };

  return {
    usageMetrics: usageMetrics || [],
    isLoading,
    error,
    updateUsage: updateUsageMutation.mutate,
    isUpdating: updateUsageMutation.isPending,
    getUsagePercentage,
    isOverLimit,
    getRemainingQuota,
  };
};