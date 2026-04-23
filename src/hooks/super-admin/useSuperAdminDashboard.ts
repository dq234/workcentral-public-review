import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const useSuperAdminDashboard = () => {
  const queryClient = useQueryClient();

  // Populate demo data
  const populateData = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('populate-super-admin-data');
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      // Invalidate all dashboard queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['real-time-activities'] });
      queryClient.invalidateQueries({ queryKey: ['platform-metrics'] });
      queryClient.invalidateQueries({ queryKey: ['system-health'] });
      queryClient.invalidateQueries({ queryKey: ['user-analytics'] });
      queryClient.invalidateQueries({ queryKey: ['financial-metrics'] });
      queryClient.invalidateQueries({ queryKey: ['user-insights'] });
      queryClient.invalidateQueries({ queryKey: ['business-insights'] });
      queryClient.invalidateQueries({ queryKey: ['platform-insights-table'] });
      
      toast.success('Dashboard data populated successfully');
    },
    onError: (error: any) => {
      console.error('Error populating data:', error);
      toast.error('Failed to populate dashboard data');
    },
  });

  // Create system event
  const createSystemEvent = useMutation({
    mutationFn: async (event: {
      event_type: string;
      event_data: any;
      severity: 'low' | 'medium' | 'high' | 'critical';
      affected_users?: string[];
    }) => {
      const { data, error } = await supabase
        .from('system_events')
        .insert([event])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-events'] });
      toast.success('System event recorded');
    },
  });

  // Add performance metric
  const addMetric = useMutation({
    mutationFn: async (metric: {
      metric_type: 'system' | 'business' | 'user' | 'revenue' | 'usage';
      metric_name: string;
      value: number;
      metadata?: any;
    }) => {
      const { data, error } = await supabase
        .from('performance_metrics')
        .insert([metric])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['platform-metrics'] });
      queryClient.invalidateQueries({ queryKey: ['system-health'] });
    },
  });

  // Create platform insight
  const createInsight = useMutation({
    mutationFn: async (insight: {
      insight_type: 'revenue' | 'user_behavior' | 'system_performance' | 'business_growth' | 'risk_analysis';
      title: string;
      description: string;
      confidence_score: number;
      priority: 'low' | 'medium' | 'high' | 'critical';
      metadata?: any;
    }) => {
      const { data, error } = await supabase
        .from('platform_insights')
        .insert([insight])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['platform-insights-table'] });
      toast.success('Platform insight created');
    },
  });

  // Log activity
  const logActivity = useMutation({
    mutationFn: async (activity: {
      user_id?: string;
      activity_type: string;
      description: string;
      metadata?: any;
    }) => {
      const { data, error } = await supabase
        .from('real_time_activities')
        .insert([activity])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['real-time-activities'] });
    },
  });

  // Get platform overview
  const platformOverview = useQuery({
    queryKey: ['platform-overview'],
    queryFn: async () => {
      // Get total counts
      const [
        { count: totalUsers },
        { count: totalWorkspaces },
        { count: totalEvents },
        { data: recentMetrics }
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('workspaces').select('*', { count: 'exact', head: true }),
        supabase.from('system_events').select('*', { count: 'exact', head: true }),
        supabase
          .from('performance_metrics')
          .select('*')
          .order('recorded_at', { ascending: false })
          .limit(5)
      ]);

      return {
        totalUsers: totalUsers || 0,
        totalWorkspaces: totalWorkspaces || 0,
        totalEvents: totalEvents || 0,
        recentMetrics: recentMetrics || [],
        lastUpdated: new Date().toISOString()
      };
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  return {
    populateData,
    createSystemEvent,
    addMetric,
    createInsight,
    logActivity,
    platformOverview,
    isPopulating: populateData.isPending,
  };
};