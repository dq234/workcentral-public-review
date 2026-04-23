import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface MonitoringAlert {
  id: string;
  alert_type: 'performance' | 'security' | 'availability' | 'capacity' | 'error_rate';
  severity: 'info' | 'warning' | 'critical' | 'emergency';
  title: string;
  description: string;
  metric_name: string;
  current_value: number;
  threshold_value: number;
  workspace_id?: string;
  resolved: boolean;
  acknowledged: boolean;
  created_at: string;
}

interface SLAMetrics {
  uptime_percentage: number;
  response_time_avg: number;
  error_rate: number;
  availability_score: number;
  performance_score: number;
  period: string;
}

interface MonitoringDashboard {
  system_status: 'healthy' | 'warning' | 'critical';
  active_alerts: number;
  critical_alerts: number;
  uptime_24h: number;
  response_time_avg: number;
  error_rate_24h: number;
  recent_alerts: MonitoringAlert[];
  performance_trends: Array<{
    hour: string;
    response_time: number;
    error_rate: number;
    requests: number;
  }>;
}

export const useProductionMonitoring = () => {
  const [loading, setLoading] = useState(false);
  const [alerts, setAlerts] = useState<MonitoringAlert[]>([]);
  const [dashboard, setDashboard] = useState<MonitoringDashboard | null>(null);

  const createAlert = useCallback(async (alertData: {
    type: MonitoringAlert['alert_type'];
    severity: MonitoringAlert['severity'];
    title: string;
    description: string;
    metric_name: string;
    current_value: number;
    threshold_value: number;
    workspace_id?: string;
  }) => {
    try {
      const { data, error } = await supabase.functions.invoke('production-monitoring', {
        body: {
          action: 'create_alert',
          alert_data: alertData
        }
      });

      if (error) throw error;

      if (alertData.severity === 'critical' || alertData.severity === 'emergency') {
        toast.error(alertData.title, {
          description: alertData.description
        });
      }

      return data.alert_id;
    } catch (err) {
      console.error('Failed to create alert:', err);
      throw err;
    }
  }, []);

  const checkThresholds = useCallback(async (metrics: {
    response_time: number;
    error_rate: number;
    cpu_usage: number;
    memory_usage: number;
  }) => {
    try {
      const { data, error } = await supabase.functions.invoke('production-monitoring', {
        body: {
          action: 'check_thresholds',
          metrics_data: metrics
        }
      });

      if (error) throw error;

      return data;
    } catch (err) {
      console.error('Failed to check thresholds:', err);
      throw err;
    }
  }, []);

  const calculateSLA = useCallback(async (period: '24h' | '7d' | '30d' = '24h', workspaceId?: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('production-monitoring', {
        body: {
          action: 'calculate_sla',
          metrics_data: { period, workspace_id: workspaceId }
        }
      });

      if (error) throw error;

      return data.sla_metrics as SLAMetrics;
    } catch (err) {
      console.error('Failed to calculate SLA:', err);
      throw err;
    }
  }, []);

  const getAlerts = useCallback(async (severity?: string, resolved: boolean = false) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('production-monitoring', {
        body: {
          action: 'get_alerts',
          alert_data: { severity, resolved }
        }
      });

      if (error) throw error;

      setAlerts(data.alerts);
      return data.alerts;
    } catch (err) {
      console.error('Failed to get alerts:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const acknowledgeAlert = useCallback(async (alertId: string, acknowledgedBy: string) => {
    try {
      const { error } = await supabase.functions.invoke('production-monitoring', {
        body: {
          action: 'acknowledge_alert',
          alert_data: { alert_id: alertId, acknowledged_by: acknowledgedBy }
        }
      });

      if (error) throw error;

      setAlerts(prev => prev.map(alert => 
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      ));

      toast.success('Alert acknowledged');
    } catch (err) {
      console.error('Failed to acknowledge alert:', err);
      toast.error('Failed to acknowledge alert');
    }
  }, []);

  const resolveAlert = useCallback(async (
    alertId: string, 
    resolvedBy: string, 
    resolutionNotes?: string
  ) => {
    try {
      const { error } = await supabase.functions.invoke('production-monitoring', {
        body: {
          action: 'resolve_alert',
          alert_data: { 
            alert_id: alertId, 
            resolved_by: resolvedBy, 
            resolution_notes: resolutionNotes 
          }
        }
      });

      if (error) throw error;

      setAlerts(prev => prev.map(alert => 
        alert.id === alertId ? { ...alert, resolved: true } : alert
      ));

      toast.success('Alert resolved');
    } catch (err) {
      console.error('Failed to resolve alert:', err);
      toast.error('Failed to resolve alert');
    }
  }, []);

  const getMonitoringDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('production-monitoring', {
        body: {
          action: 'monitoring_dashboard'
        }
      });

      if (error) throw error;

      setDashboard(data.dashboard);
      return data.dashboard as MonitoringDashboard;
    } catch (err) {
      console.error('Failed to get monitoring dashboard:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-refresh dashboard every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (!loading) {
        getMonitoringDashboard();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [getMonitoringDashboard, loading]);

  return {
    createAlert,
    checkThresholds,
    calculateSLA,
    getAlerts,
    acknowledgeAlert,
    resolveAlert,
    getMonitoringDashboard,
    alerts,
    dashboard,
    loading
  };
};