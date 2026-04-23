import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface RealtimeEvent {
  workspaceId: string;
  eventType: string;
  eventData: any;
  triggerAnalysis?: boolean;
}

interface RealtimeMetrics {
  activeUsers: number;
  systemHealth: string;
  departmentActivity: { [key: string]: number };
  alertsTriggered: number;
  performanceMetrics: {
    avgResponseTime: number;
    uptime: number;
    errorRate: number;
  };
}

export const useRealtimeAnalytics = (workspaceId: string) => {
  const [metrics, setMetrics] = useState<RealtimeMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const processRealtimeEvent = useCallback(async (event: RealtimeEvent): Promise<any> => {
    try {
      console.log('Processing realtime event:', event);
      
      const { data: result, error } = await supabase.functions.invoke('realtime-analytics-processor', {
        body: event
      });

      if (error) {
        console.error('Realtime processing error:', error);
        throw error;
      }

      console.log('Realtime processing result:', result);
      
      if (!result.success) {
        throw new Error(result.error || 'Realtime processing failed');
      }

      // Handle alerts
      if (result.alerts && result.alerts.length > 0) {
        result.alerts.forEach((alert: any) => {
          toast.error(`${alert.type.toUpperCase()} Alert`, {
            description: alert.message
          });
        });
      }

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Realtime processing failed';
      console.error('Realtime processing error:', err);
      
      toast.error('Processing Failed', {
        description: errorMessage
      });
      
      return null;
    }
  }, []);

  const trackUserActivity = useCallback(async (activityData: any) => {
    return processRealtimeEvent({
      workspaceId,
      eventType: 'user_activity',
      eventData: activityData,
      triggerAnalysis: true
    });
  }, [workspaceId, processRealtimeEvent]);

  const trackSystemMetric = useCallback(async (metricData: any) => {
    return processRealtimeEvent({
      workspaceId,
      eventType: 'system_metric',
      eventData: metricData,
      triggerAnalysis: false
    });
  }, [workspaceId, processRealtimeEvent]);

  const trackBusinessEvent = useCallback(async (eventData: any) => {
    return processRealtimeEvent({
      workspaceId,
      eventType: 'business_event',
      eventData: eventData,
      triggerAnalysis: true
    });
  }, [workspaceId, processRealtimeEvent]);

  const fetchCurrentMetrics = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await processRealtimeEvent({
        workspaceId,
        eventType: 'metrics_request',
        eventData: { requestType: 'current_state' }
      });

      if (result && result.processedEvent?.metrics) {
        setMetrics(result.processedEvent.metrics);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch metrics';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [workspaceId, processRealtimeEvent]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!workspaceId) return;

    const channel = supabase
      .channel(`realtime_analytics_${workspaceId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'analytics_events',
          filter: `workspace_id=eq.${workspaceId}`
        },
        (payload) => {
          console.log('Realtime analytics update:', payload);
          // Automatically refresh metrics on new events
          fetchCurrentMetrics();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'realtime_alerts',
          filter: `workspace_id=eq.${workspaceId}`
        },
        (payload) => {
          console.log('New alert:', payload);
          const alert = payload.new as any;
          toast.error(`${alert.alert_type.toUpperCase()} Alert`, {
            description: alert.message
          });
        }
      )
      .subscribe((status) => {
        console.log('Realtime analytics subscription status:', status);
        setIsConnected(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(channel);
      setIsConnected(false);
    };
  }, [workspaceId, fetchCurrentMetrics]);

  // Initial metrics fetch
  useEffect(() => {
    if (workspaceId) {
      fetchCurrentMetrics();
    }
  }, [workspaceId, fetchCurrentMetrics]);

  return {
    metrics,
    loading,
    error,
    isConnected,
    processRealtimeEvent,
    trackUserActivity,
    trackSystemMetric,
    trackBusinessEvent,
    fetchCurrentMetrics
  };
};