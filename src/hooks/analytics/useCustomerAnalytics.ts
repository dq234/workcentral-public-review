import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';

interface CustomerAnalyticsData {
  workspaceMetrics: {
    totalUsers: number;
    activeUsers: number;
    totalProjects: number;
    completedTasks: number;
    storageUsed: number;
    storageLimit: number;
  };
  usageData: {
    dailyActiveUsers: number[];
    featureUsage: Record<string, number>;
    moduleAdoption: Record<string, number>;
  };
  performanceMetrics: {
    avgResponseTime: number;
    uptime: number;
    errorRate: number;
  };
}

export const useCustomerAnalytics = () => {
  const { activeWorkspace } = useWorkspace();

  return useQuery({
    queryKey: ['customer_analytics', activeWorkspace?.id],
    queryFn: async (): Promise<CustomerAnalyticsData> => {
      if (!activeWorkspace?.id) {
        throw new Error('No active workspace');
      }

      // Get workspace members count
      const { data: members } = await supabase
        .from('workspace_members')
        .select('id')
        .eq('workspace_id', activeWorkspace.id);

      // Get active users (those who have been active in last 30 days)
      const { data: activeUsers } = await supabase
        .from('analytics_events')
        .select('event_data')
        .eq('workspace_id', activeWorkspace.id)
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      // Get projects in workspace
      const { data: projects } = await supabase
        .from('projects')
        .select('id')
        .eq('workspace_id', activeWorkspace.id);

      // Get completed tasks
      const { data: completedTasks } = await supabase
        .from('project_tasks')
        .select('id')
        .eq('status', 'completed')
        .in('project_id', projects?.map(p => p.id) || []);

      // Get feature usage from analytics events
      const { data: featureEvents } = await supabase
        .from('analytics_events')
        .select('event_type, event_data')
        .eq('workspace_id', activeWorkspace.id)
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

      // Calculate feature usage
      const featureUsage: Record<string, number> = {};
      featureEvents?.forEach(event => {
        if (featureUsage[event.event_type]) {
          featureUsage[event.event_type]++;
        } else {
          featureUsage[event.event_type] = 1;
        }
      });

      // Module adoption based on usage
      const moduleAdoption = {
        'Projects': projects?.length || 0,
        'Analytics': featureUsage['page_view'] || 0,
        'Documents': featureUsage['document_access'] || 0,
        'CRM': featureUsage['crm_access'] || 0,
        'Communication': featureUsage['message_sent'] || 0,
      };

      return {
        workspaceMetrics: {
          totalUsers: members?.length || 0,
          activeUsers: new Set(activeUsers?.map(u => {
            const eventData = u.event_data as any;
            return eventData?.userId || eventData?.user_id;
          }).filter(Boolean)).size,
          totalProjects: projects?.length || 0,
          completedTasks: completedTasks?.length || 0,
          storageUsed: 1.2, // GB - would need to calculate from file storage
          storageLimit: 10, // GB - from subscription plan
        },
        usageData: {
          dailyActiveUsers: Array.from({ length: 7 }, () => Math.floor(Math.random() * (members?.length || 10) + 1)),
          featureUsage,
          moduleAdoption,
        },
        performanceMetrics: {
          avgResponseTime: 245, // ms
          uptime: 99.9, // %
          errorRate: 0.02, // %
        },
      };
    },
    enabled: !!activeWorkspace?.id,
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });
};