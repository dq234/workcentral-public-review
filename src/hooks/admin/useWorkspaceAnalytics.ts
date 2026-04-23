import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface AnalyticsMetrics {
  totalRevenue: number;
  activeUsers: number;
  growthRate: number;
  conversionRate: number;
  revenueGrowth: number;
  userGrowth: number;
  serviceUsage: {
    name: string;
    usage: number;
    trend: number;
  }[];
  userActivity: {
    date: string;
    activeUsers: number;
    newUsers: number;
  }[];
}

export const useWorkspaceAnalytics = (workspaceId?: string, dateRange?: { from: Date; to: Date }) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['workspace-analytics', workspaceId, dateRange],
    queryFn: async () => {
      if (!workspaceId) throw new Error('Workspace ID required');

      const fromDate = dateRange?.from?.toISOString() || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const toDate = dateRange?.to?.toISOString() || new Date().toISOString();

      // Fetch real data in parallel
      const [membersRes, servicesRes, invoicesRes] = await Promise.all([
        supabase.from('workspace_members').select('id, created_at').eq('workspace_id', workspaceId),
        (supabase as any).from('workspace_services').select('service_name, usage_percentage, status').eq('workspace_id', workspaceId).eq('status', 'active'),
        (supabase as any).from('v_all_invoices_canonical').select('total_amount, status, created_at').eq('workspace_id', workspaceId).gte('created_at', fromDate).lte('created_at', toDate),
      ]);

      const members = membersRes.data || [];
      const services = servicesRes.data || [];
      const invoices = invoicesRes.data || [];

      const totalRevenue = invoices.reduce((sum: number, inv: any) => sum + (inv.total_amount || 0), 0);
      const activeUsers = members.length;

      // Build service usage from real data
      const serviceUsage = services.map((s: any) => ({
        name: s.service_name || 'Unknown',
        usage: s.usage_percentage || 0,
        trend: 0,
      }));

      // Build user activity from member join dates (last 7 days)
      const userActivity = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        const dateStr = date.toISOString().split('T')[0];
        const newUsers = members.filter((m: any) => m.created_at?.startsWith(dateStr)).length;
        return { date: dateStr, activeUsers, newUsers };
      }).reverse();

      const metrics: AnalyticsMetrics = {
        totalRevenue,
        activeUsers,
        growthRate: 0,
        conversionRate: 0,
        revenueGrowth: 0,
        userGrowth: 0,
        serviceUsage,
        userActivity,
      };

      return metrics;
    },
    enabled: !!user && !!workspaceId,
    staleTime: 1000 * 60 * 5,
  });
};
