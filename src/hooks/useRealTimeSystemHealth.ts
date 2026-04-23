import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useWorkspace } from './useWorkspace';

interface SystemHealth {
  overall_status: 'healthy' | 'warning' | 'critical';
  response_time: number;
  cpu_usage: number;
  memory_usage: number;
  disk_usage: number;
  uptime: number;
  active_connections: number;
  requests_per_minute: number;
  errors_last_hour: number;
  timestamp: string;
}

interface PerformanceMetric {
  metric_name: string;
  current_value: number;
  trend: 'up' | 'down' | 'stable';
  threshold_status: 'normal' | 'warning' | 'critical';
  last_updated: string;
}

export const useRealTimeSystemHealth = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<any[]>([]);

  const fetchSystemHealth = useCallback(async () => {
    if (!activeWorkspace?.id) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch current system health
      const { data: healthResponse, error: healthError } = await supabase.functions.invoke('backend-operations', {
        body: {
          operation: 'get_system_health',
          workspaceId: activeWorkspace.id
        }
      });

      if (healthError) {
        throw healthError;
      }

      if (healthResponse?.success) {
        setHealth(healthResponse.data);
      }

      // Fetch performance metrics from sync service
      const { data: performanceResponse, error: performanceError } = await supabase.functions.invoke('realtime-data-sync', {
        body: {
          operation: 'sync_performance',
          workspace_id: activeWorkspace.id
        }
      });

      if (performanceError) {
        console.error('Performance sync error:', performanceError);
      } else if (performanceResponse?.success) {
        const perfData = performanceResponse.data;
        
        // Convert performance data to metrics format
        const performanceMetrics: PerformanceMetric[] = [
          {
            metric_name: 'Response Time',
            current_value: perfData.response_time,
            trend: perfData.response_time < 150 ? 'down' : 'up',
            threshold_status: perfData.response_time < 200 ? 'normal' : perfData.response_time < 500 ? 'warning' : 'critical',
            last_updated: perfData.timestamp
          },
          {
            metric_name: 'CPU Usage',
            current_value: perfData.cpu_usage,
            trend: perfData.cpu_usage < 50 ? 'stable' : 'up',
            threshold_status: perfData.cpu_usage < 70 ? 'normal' : perfData.cpu_usage < 85 ? 'warning' : 'critical',
            last_updated: perfData.timestamp
          },
          {
            metric_name: 'Memory Usage',
            current_value: perfData.memory_usage,
            trend: perfData.memory_usage < 70 ? 'stable' : 'up',
            threshold_status: perfData.memory_usage < 80 ? 'normal' : perfData.memory_usage < 90 ? 'warning' : 'critical',
            last_updated: perfData.timestamp
          },
          {
            metric_name: 'Requests/Min',
            current_value: perfData.requests_per_minute,
            trend: 'stable',
            threshold_status: 'normal',
            last_updated: perfData.timestamp
          }
        ];

        setMetrics(performanceMetrics);

        // Generate alerts for critical metrics
        const newAlerts = performanceMetrics
          .filter(m => m.threshold_status === 'critical' || m.threshold_status === 'warning')
          .map(m => ({
            id: crypto.randomUUID(),
            type: m.threshold_status,
            title: `${m.metric_name} ${m.threshold_status.toUpperCase()}`,
            message: `${m.metric_name} is at ${m.current_value}${m.metric_name.includes('Usage') ? '%' : m.metric_name.includes('Time') ? 'ms' : ''}`,
            timestamp: m.last_updated
          }));

        setAlerts(newAlerts);
      }

    } catch (err) {
      console.error('Failed to fetch system health:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch system health');
    } finally {
      setLoading(false);
    }
  }, [activeWorkspace?.id]);

  // Set up real-time subscription for health updates
  useEffect(() => {
    if (!activeWorkspace?.id) return;

    const channel = supabase
      .channel('system-health')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'real_time_analytics',
          filter: `workspace_id=eq.${activeWorkspace.id}`
        },
        () => {
          fetchSystemHealth();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeWorkspace?.id, fetchSystemHealth]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(fetchSystemHealth, 30000);
    return () => clearInterval(interval);
  }, [fetchSystemHealth]);

  // Initial load
  useEffect(() => {
    fetchSystemHealth();
  }, [fetchSystemHealth]);

  // Force refresh system health
  const refreshHealth = useCallback(async () => {
    await fetchSystemHealth();
  }, [fetchSystemHealth]);

  // Clear specific alert
  const clearAlert = useCallback((alertId: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
  }, []);

  // Get health status color
  const getHealthStatusColor = useCallback((status: string) => {
    switch (status) {
      case 'healthy':
      case 'normal':
        return 'text-green-600';
      case 'warning':
        return 'text-yellow-600';
      case 'critical':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  }, []);

  return {
    health,
    metrics,
    alerts,
    loading,
    error,
    refreshHealth,
    clearAlert,
    getHealthStatusColor
  };
};