import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface PlatformAnalyticsData {
  platformMetrics: {
    totalWorkspaces: number;
    totalUsers: number;
    totalRevenue: number;
    averageWorkspaceSize: number;
    subscriptionDistribution: Record<string, number>;
  };
  growthMetrics: {
    monthlyUserGrowth: number;
    monthlyRevenueGrowth: number;
    churnRate: number;
    conversionRate: number;
  };
  systemHealth: {
    uptime: number;
    avgResponseTime: number;
    errorRate: number;
    storageUsage: number;
  };
}

export const useSuperAdminAnalytics = () => {
  return useQuery({
    queryKey: ['super_admin_analytics'],
    queryFn: async (): Promise<PlatformAnalyticsData> => {
      // Only super admins can access this data
      const { data: currentUser } = await supabase.auth.getUser();
      if (!currentUser.user) {
        throw new Error('Unauthorized');
      }

      // Check if user has super admin role
      const { data: userRole } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', currentUser.user.id)
        .eq('is_active', true)
        .single();

      if (userRole?.role !== 'super_admin') {
        throw new Error('Access denied - Super admin role required');
      }

      // Get platform-wide metrics
      const [
        { count: totalWorkspaces },
        { count: totalUsers },
        { data: subscriptions },
        { data: recentUsers },
        { data: lastMonthUsers }
      ] = await Promise.all([
        supabase.from('workspaces').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('user_subscriptions').select('billing_plan_id, status'),
        supabase.from('profiles').select('created_at').gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),
        supabase.from('profiles').select('created_at').gte('created_at', new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()).lt('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
      ]);

      // Calculate subscription distribution
      const subscriptionDistribution: Record<string, number> = {};
      subscriptions?.forEach(sub => {
        const plan = sub.billing_plan_id || 'unknown';
        subscriptionDistribution[plan] = (subscriptionDistribution[plan] || 0) + 1;
      });

      // Calculate growth rates
      const currentMonthUsers = recentUsers?.length || 0;
      const lastMonthUsersCount = lastMonthUsers?.length || 0;
      const monthlyUserGrowth = lastMonthUsersCount > 0 
        ? ((currentMonthUsers - lastMonthUsersCount) / lastMonthUsersCount) * 100 
        : 0;

      // Get workspace sizes for average calculation
      const { data: workspaceSizes } = await supabase
        .from('workspace_members')
        .select('workspace_id')
        .then(async (result) => {
          if (!result.data) return { data: [] };
          
          const sizeMap: Record<string, number> = {};
          result.data.forEach(member => {
            sizeMap[member.workspace_id] = (sizeMap[member.workspace_id] || 0) + 1;
          });
          
          return { data: Object.values(sizeMap) };
        });

      const averageWorkspaceSize = workspaceSizes?.length 
        ? workspaceSizes.reduce((a, b) => a + b, 0) / workspaceSizes.length 
        : 0;

      return {
        platformMetrics: {
          totalWorkspaces: totalWorkspaces || 0,
          totalUsers: totalUsers || 0,
          totalRevenue: 250000, // This would come from billing system
          averageWorkspaceSize: Math.round(averageWorkspaceSize),
          subscriptionDistribution,
        },
        growthMetrics: {
          monthlyUserGrowth,
          monthlyRevenueGrowth: 18.3, // This would come from billing analytics
          churnRate: 2.1,
          conversionRate: 12.8,
        },
        systemHealth: {
          uptime: 99.95,
          avgResponseTime: 187,
          errorRate: 0.01,
          storageUsage: 78.5,
        },
      };
    },
    refetchInterval: 10 * 60 * 1000, // Refresh every 10 minutes
    retry: 1,
  });
};