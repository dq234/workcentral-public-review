import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// Helper function to calculate real growth metrics
const calculateGrowthMetrics = async () => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const sixtyDaysAgo = new Date();
  sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

  // Calculate user growth
  const { count: recentUsers } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', thirtyDaysAgo.toISOString());

  const { count: previousUsers } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', sixtyDaysAgo.toISOString())
    .lt('created_at', thirtyDaysAgo.toISOString());

  const userGrowth = previousUsers && previousUsers > 0 
    ? ((recentUsers || 0) - previousUsers) / previousUsers * 100 
    : null;

  // Calculate revenue growth
  const { data: recentRevenue } = await supabase
    .from('booking_payments')
    .select('amount')
    .eq('status', 'completed')
    .gte('created_at', thirtyDaysAgo.toISOString());

  const { data: previousRevenue } = await supabase
    .from('booking_payments')
    .select('amount')
    .eq('status', 'completed')
    .gte('created_at', sixtyDaysAgo.toISOString())
    .lt('created_at', thirtyDaysAgo.toISOString());

  const recentTotal = recentRevenue?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
  const previousTotal = previousRevenue?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
  const revenueGrowth = previousTotal > 0 
    ? (recentTotal - previousTotal) / previousTotal * 100 
    : null;

  // Calculate workspace growth
  const { count: recentWorkspaces } = await supabase
    .from('workspaces')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', thirtyDaysAgo.toISOString());

  const { count: previousWorkspaces } = await supabase
    .from('workspaces')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', sixtyDaysAgo.toISOString())
    .lt('created_at', thirtyDaysAgo.toISOString());

  const workspaceGrowth = previousWorkspaces && previousWorkspaces > 0 
    ? ((recentWorkspaces || 0) - previousWorkspaces) / previousWorkspaces * 100 
    : null;

  return {
    user_growth: userGrowth !== null ? Math.round(userGrowth * 10) / 10 : null,
    revenue_growth: revenueGrowth !== null ? Math.round(revenueGrowth * 10) / 10 : null,
    workspace_growth: workspaceGrowth !== null ? Math.round(workspaceGrowth * 10) / 10 : null
  };
};

export const useSystemHealth = () => {
  return useQuery({
    queryKey: ['system-health'],
    queryFn: async () => {
      // Get system metrics from performance_metrics table
      const { data: metrics, error } = await supabase
        .from('performance_metrics')
        .select('*')
        .eq('metric_type', 'system')
        .order('recorded_at', { ascending: false })
        .limit(10);

      if (error) throw error;

      // Calculate system health metrics from real data
      const uptimeMetric = metrics?.find(m => m.metric_name === 'uptime');
      const loadMetric = metrics?.find(m => m.metric_name === 'load_average');
      
      // Get active incidents count from audit logs
      const { count: activeIncidents } = await supabase
        .from('audit_logs')
        .select('*', { count: 'exact', head: true })
        .eq('severity', 'error')
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

      return {
        uptime_percent: uptimeMetric?.value ?? null,
        active_incidents: activeIncidents ?? 0,
        load_average: loadMetric?.value ?? null,
        checked_at: new Date().toISOString(),
        service_status: [
          { name: 'API Gateway', status: 'healthy', responseTime: null },
          { name: 'Database', status: 'healthy', responseTime: null },
          { name: 'Authentication', status: 'healthy', responseTime: null },
          { name: 'Storage', status: 'healthy', responseTime: null }
        ]
      };
    },
    refetchInterval: 30000,
  });
};

export const usePlatformMetrics = () => {
  return useQuery({
    queryKey: ['platform-metrics'],
    queryFn: async () => {
      // Get total users count
      const { count: totalUsers, error: usersError } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      if (usersError) throw usersError;

      // Get active workspaces
      const { count: activeWorkspaces, error: workspacesError } = await supabase
        .from('workspaces')
        .select('*', { count: 'exact', head: true });

      if (workspacesError) throw workspacesError;

      // Get revenue from booking payments (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data: revenue, error: revenueError } = await supabase
        .from('booking_payments')
        .select('amount')
        .eq('status', 'completed')
        .gte('created_at', thirtyDaysAgo.toISOString());

      if (revenueError) throw revenueError;

      const totalRevenue = revenue?.reduce((sum, payment) => sum + Number(payment.amount), 0) || 0;

      // Calculate real service utilization from analytics events
      const { count: recentEvents } = await supabase
        .from('analytics_events')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

      // Service utilization based on actual activity (events per user)
      const serviceUtilization = totalUsers && totalUsers > 0 && recentEvents
        ? Math.min(Math.round((recentEvents / totalUsers) * 10), 100)
        : null;

      return {
        total_users: totalUsers || 0,
        active_workspaces: activeWorkspaces || 0,
        monthly_revenue: totalRevenue,
        service_utilization: serviceUtilization,
        growth_metrics: await calculateGrowthMetrics()
      };
    },
    refetchInterval: 60000,
  });
};

export const useUserAnalytics = () => {
  return useQuery({
    queryKey: ['user-analytics'],
    queryFn: async () => {
      // Get user registrations by month
      const { data: users, error } = await supabase
        .from('profiles')
        .select('created_at')
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Process user growth data
      const monthlyData = users?.reduce((acc: any[], user) => {
        const month = new Date(user.created_at).toLocaleDateString('en-US', { month: 'short' });
        const existing = acc.find(item => item.month === month);
        if (existing) {
          existing.users += 1;
        } else {
          acc.push({ month, users: 1, active: 1 });
        }
        return acc;
      }, []) || [];

      // Get actual active users from recent activity
      const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
      const { data: recentSessions } = await supabase
        .from('analytics_events')
        .select('session_id')
        .gte('created_at', fifteenMinutesAgo.toISOString());

      const uniqueActiveSessions = new Set(recentSessions?.map(e => e.session_id)).size;

      return {
        total_users: users?.length || 0,
        monthly_growth: monthlyData.slice(-6), // Last 6 months
        active_users: uniqueActiveSessions,
        user_retention: null // Would need historical data to calculate
      };
    },
    refetchInterval: 300000,
  });
};

export const useFinancialMetrics = () => {
  return useQuery({
    queryKey: ['financial-metrics'],
    queryFn: async () => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const sixtyDaysAgo = new Date();
      sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

      // Get payment data
      const { data: payments, error } = await supabase
        .from('booking_payments')
        .select('amount, created_at, status')
        .gte('created_at', thirtyDaysAgo.toISOString());

      if (error) throw error;

      const completedPayments = payments?.filter(p => p.status === 'completed') || [];
      const totalRevenue = completedPayments.reduce((sum, p) => sum + Number(p.amount), 0);
      const avgTransactionValue = completedPayments.length > 0 ? totalRevenue / completedPayments.length : 0;

      // Get previous period revenue for growth calculation
      const { data: previousPayments } = await supabase
        .from('booking_payments')
        .select('amount')
        .eq('status', 'completed')
        .gte('created_at', sixtyDaysAgo.toISOString())
        .lt('created_at', thirtyDaysAgo.toISOString());

      const previousRevenue = previousPayments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
      const revenueGrowth = previousRevenue > 0 
        ? Math.round(((totalRevenue - previousRevenue) / previousRevenue) * 100 * 10) / 10 
        : null;

      // Get billing adjustments
      const { data: adjustments, error: adjustError } = await supabase
        .from('billing_adjustments')
        .select('amount, adjustment_type')
        .gte('created_at', thirtyDaysAgo.toISOString());

      if (adjustError) throw adjustError;

      const totalAdjustments = adjustments?.reduce((sum, adj) => sum + Number(adj.amount), 0) || 0;

      return {
        monthly_revenue: totalRevenue,
        average_transaction: avgTransactionValue,
        total_adjustments: totalAdjustments,
        revenue_growth: revenueGrowth,
        profit_margin: null, // Would need cost data to calculate
        monthly_data: completedPayments.reduce((acc: any[], payment) => {
          const month = new Date(payment.created_at).toLocaleDateString('en-US', { month: 'short' });
          const existing = acc.find(item => item.month === month);
          if (existing) {
            existing.revenue += Number(payment.amount);
          } else {
            acc.push({ month, revenue: Number(payment.amount) });
          }
          return acc;
        }, [])
      };
    },
    refetchInterval: 300000,
  });
};

export const useUsageInsights = () => {
  return useQuery({
    queryKey: ['usage-insights'],
    queryFn: async () => {
      // Get real usage data from performance_metrics
      const { data: usageMetrics, error } = await supabase
        .from('performance_metrics')
        .select('*')
        .eq('metric_type', 'usage')
        .order('recorded_at', { ascending: false })
        .limit(10);

      if (error) throw error;

      // Get active sessions from analytics_events
      const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
      const { data: recentSessions } = await supabase
        .from('analytics_events')
        .select('session_id')
        .gte('created_at', fifteenMinutesAgo.toISOString());

      const activeSessions = new Set(recentSessions?.map(e => e.session_id)).size;

      // Get feature usage from analytics_events
      const { data: featureEvents } = await supabase
        .from('analytics_events')
        .select('event_type')
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

      // Count feature usage
      const featureCounts: Record<string, number> = {};
      featureEvents?.forEach(event => {
        const feature = event.event_type.split('_')[0];
        featureCounts[feature] = (featureCounts[feature] || 0) + 1;
      });

      const totalEvents = Object.values(featureCounts).reduce((sum, count) => sum + count, 0);
      const topFeatures = Object.entries(featureCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 4)
        .map(([name, count]) => ({
          name: name.charAt(0).toUpperCase() + name.slice(1),
          usage: totalEvents > 0 ? Math.round((count / totalEvents) * 100) : 0
        }));
      
      return {
        total_api_calls: usageMetrics?.reduce((sum, metric) => sum + (metric.value || 0), 0) || null,
        active_sessions: activeSessions,
        storage_used_gb: null, // Would need storage metrics
        bandwidth_used_gb: null, // Would need bandwidth metrics
        top_features: topFeatures.length > 0 ? topFeatures : null
      };
    },
    refetchInterval: 30000,
  });
};
