import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface WorkspaceService {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'inactive' | 'maintenance';
  enabled: boolean;
  usage_percentage?: number;
  last_updated?: string;
}

export const useWorkspaceServices = (workspaceId?: string | null) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['workspace-services', workspaceId],
    queryFn: async () => {
      if (!workspaceId) throw new Error('Workspace ID required');

      const { data, error } = await (supabase as any)
        .from('workspace_services')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const services: WorkspaceService[] = (data || []).map((service: any) => ({
        id: service.id,
        name: service.service_name || service.name,
        description: service.description || '',
        status: service.status || 'active',
        enabled: service.enabled ?? true,
        usage_percentage: service.usage_percentage || 0,
        last_updated: service.updated_at,
      }));

      return services;
    },
    enabled: !!user && !!workspaceId,
    staleTime: 1000 * 60 * 5,
  });
};

export const useServiceMetrics = (workspaceId?: string | null) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['service-metrics', workspaceId],
    queryFn: async () => {
      if (!workspaceId) throw new Error('Workspace ID required');

      const { data, error } = await (supabase as any)
        .from('workspace_services')
        .select('status, usage_percentage')
        .eq('workspace_id', workspaceId);

      if (error) throw error;

      const services = data || [];
      const activeServices = services.filter((s: any) => s.status === 'active').length;
      const avgUsage = services.length > 0
        ? Math.round(services.reduce((sum: number, s: any) => sum + (s.usage_percentage || 0), 0) / services.length)
        : 0;

      return {
        activeServices,
        avgUsage,
        healthScore: activeServices > 0 ? Math.round((activeServices / Math.max(services.length, 1)) * 100) : 0,
      };
    },
    enabled: !!user && !!workspaceId,
    staleTime: 1000 * 60 * 2,
  });
};
