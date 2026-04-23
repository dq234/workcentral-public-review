import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

interface SystemMetric {
  id: string;
  cpu_usage: number;
  memory_usage: number;
  disk_usage: number;
  response_time: number;
  active_connections: number;
  uptime_percentage: number;
  error_rate: number;
  throughput: number;
  collected_at: string;
  metadata?: any;
}

interface SystemHealth {
  id: string;
  overall_status: 'healthy' | 'warning' | 'critical';
  cpu_usage: number;
  memory_usage: number;
  disk_usage: number;
  response_time: number;
  uptime: number;
  active_connections: number;
  last_updated: string;
}

export const useRealTimeSystemMetrics = () => {
  const [metrics, setMetrics] = useState<SystemMetric[]>([]);
  const [latestHealth, setLatestHealth] = useState<SystemHealth | null>(null);
  const [isCollecting, setIsCollecting] = useState(false);

  // Query latest metrics
  const { data: latestMetrics, isLoading } = useQuery({
    queryKey: ['system-metrics-latest'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('system_metrics_detailed')
        .select('*')
        .order('collected_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      return data || [];
    },
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Query current system health
  const { data: currentHealth } = useQuery({
    queryKey: ['system-health-current'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('system_health_status')
        .select('*')
        .eq('id', 'main-system')
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    },
    refetchInterval: 15000, // Refetch every 15 seconds
  });

  // Set up real-time subscription for new metrics
  useEffect(() => {
    const channel = supabase
      .channel('system-metrics-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'system_metrics_detailed'
        },
        (payload) => {
          console.log('New system metric received:', payload.new);
          setMetrics(prev => [payload.new as SystemMetric, ...prev.slice(0, 19)]);
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'system_health_status'
        },
        (payload) => {
          console.log('System health updated:', payload.new);
          if (payload.new && typeof payload.new === 'object' && 'overall_status' in payload.new) {
            setLatestHealth({
              ...payload.new,
              overall_status: (payload.new as any).overall_status as 'critical' | 'warning' | 'healthy'
            } as SystemHealth);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Update local state when query data changes
  useEffect(() => {
    if (latestMetrics) {
      setMetrics(latestMetrics);
    }
  }, [latestMetrics]);

  useEffect(() => {
    if (currentHealth) {
      setLatestHealth({
        ...currentHealth,
        overall_status: currentHealth.overall_status as 'critical' | 'warning' | 'healthy'
      });
    }
  }, [currentHealth]);

  // Trigger metric collection
  const collectMetrics = useCallback(async () => {
    setIsCollecting(true);
    try {
      const { data, error } = await supabase.functions.invoke('system-metrics-collector');
      
      if (error) {
        console.error('Error collecting metrics:', error);
        throw error;
      }
      
      console.log('Metrics collection triggered:', data);
      return data;
    } catch (error) {
      console.error('Failed to collect metrics:', error);
      throw error;
    } finally {
      setIsCollecting(false);
    }
  }, []);

  // Get formatted metrics for UI display
  const getDisplayMetrics = useCallback(() => {
    if (!latestHealth) return [];

    return [
      {
        id: 'cpu',
        name: 'CPU Usage',
        value: latestHealth.cpu_usage,
        unit: '%',
        status: latestHealth.cpu_usage > 80 ? 'critical' : latestHealth.cpu_usage > 60 ? 'warning' : 'healthy',
        target: 80,
        lastUpdated: latestHealth.last_updated
      },
      {
        id: 'memory',
        name: 'Memory Usage',
        value: latestHealth.memory_usage,
        unit: '%',
        status: latestHealth.memory_usage > 85 ? 'critical' : latestHealth.memory_usage > 70 ? 'warning' : 'healthy',
        target: 85,
        lastUpdated: latestHealth.last_updated
      },
      {
        id: 'response',
        name: 'API Response Time',
        value: latestHealth.response_time,
        unit: 'ms',
        status: latestHealth.response_time > 1000 ? 'critical' : latestHealth.response_time > 500 ? 'warning' : 'healthy',
        target: 500,
        lastUpdated: latestHealth.last_updated
      },
      {
        id: 'connections',
        name: 'Active Connections',
        value: latestHealth.active_connections,
        unit: 'connections',
        status: latestHealth.active_connections > 100 ? 'warning' : 'healthy',
        target: 150,
        lastUpdated: latestHealth.last_updated
      }
    ];
  }, [latestHealth]);

  return {
    metrics,
    latestHealth,
    displayMetrics: getDisplayMetrics(),
    isLoading,
    isCollecting,
    collectMetrics,
    overallStatus: latestHealth?.overall_status || 'healthy',
    lastUpdated: latestHealth?.last_updated
  };
};