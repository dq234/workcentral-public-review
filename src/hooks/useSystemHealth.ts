import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from './useWorkspace';

interface SystemHealthMetrics {
  overall_status: 'healthy' | 'warning' | 'critical';
  response_time: number;
  cpu_usage: number;
  memory_usage: number;
  disk_usage: number;
  uptime: number;
  active_connections: number;
  last_updated?: string;
}

interface HealthAlert {
  id: string;
  type: 'warning' | 'critical';
  message: string;
  metric: string;
  value: number;
  threshold: number;
  created_at: string;
}

export const useSystemHealth = () => {
  const { activeWorkspace } = useWorkspace();
  const [healthMetrics, setHealthMetrics] = useState<SystemHealthMetrics | null>(null);
  const [alerts, setAlerts] = useState<HealthAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHealthData = useCallback(async () => {
    if (!activeWorkspace?.id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('backend-operations', {
        body: {
          operation: 'get_system_health',
          workspaceId: activeWorkspace.id
        }
      });

      if (error) throw error;
      if (data.success) {
        setHealthMetrics({
          ...data.data,
          last_updated: new Date().toISOString()
        });

        // Generate alerts based on thresholds
        const newAlerts: HealthAlert[] = [];
        const metrics = data.data;

        if (metrics.cpu_usage > 80) {
          newAlerts.push({
            id: crypto.randomUUID(),
            type: metrics.cpu_usage > 90 ? 'critical' : 'warning',
            message: `High CPU usage detected: ${metrics.cpu_usage}%`,
            metric: 'cpu_usage',
            value: metrics.cpu_usage,
            threshold: 80,
            created_at: new Date().toISOString()
          });
        }

        if (metrics.memory_usage > 85) {
          newAlerts.push({
            id: crypto.randomUUID(),
            type: metrics.memory_usage > 95 ? 'critical' : 'warning',
            message: `High memory usage detected: ${metrics.memory_usage}%`,
            metric: 'memory_usage',
            value: metrics.memory_usage,
            threshold: 85,
            created_at: new Date().toISOString()
          });
        }

        if (metrics.response_time > 500) {
          newAlerts.push({
            id: crypto.randomUUID(),
            type: metrics.response_time > 1000 ? 'critical' : 'warning',
            message: `Slow response time detected: ${metrics.response_time}ms`,
            metric: 'response_time',
            value: metrics.response_time,
            threshold: 500,
            created_at: new Date().toISOString()
          });
        }

        setAlerts(newAlerts);
        setError(null);
      }
    } catch (err) {
      console.error('Failed to load system health data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load system health');
    } finally {
      setLoading(false);
    }
  }, [activeWorkspace?.id]);

  // Auto-refresh health data every 30 seconds
  useEffect(() => {
    loadHealthData();
    
    const interval = setInterval(loadHealthData, 30000);
    return () => clearInterval(interval);
  }, [loadHealthData]);

  const getHealthStatus = useCallback((metrics: SystemHealthMetrics): 'healthy' | 'warning' | 'critical' => {
    if (metrics.cpu_usage > 90 || metrics.memory_usage > 95 || metrics.response_time > 1000) {
      return 'critical';
    }
    if (metrics.cpu_usage > 80 || metrics.memory_usage > 85 || metrics.response_time > 500) {
      return 'warning';
    }
    return 'healthy';
  }, []);

  const getStatusColor = useCallback((status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600';
      case 'warning': return 'text-yellow-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  }, []);

  return {
    healthMetrics,
    alerts,
    loading,
    error,
    refresh: loadHealthData,
    getHealthStatus,
    getStatusColor
  };
};