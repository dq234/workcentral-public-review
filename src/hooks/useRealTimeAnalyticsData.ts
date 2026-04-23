import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useWorkspace } from './useWorkspace';

interface RealTimeMetric {
  id: string;
  metric_name: string;
  metric_value: number;
  metric_type: string;
  metadata: any;
  recorded_at: string;
}

interface AnalyticsSummary {
  total_events: number;
  unique_users: number;
  page_views: number;
  user_actions: number;
  top_pages: Record<string, number>;
  real_time_metrics: RealTimeMetric[];
}

export const useRealTimeAnalyticsData = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const [metrics, setMetrics] = useState<RealTimeMetric[]>([]);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = useCallback(async () => {
    if (!activeWorkspace?.id) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch real-time metrics
      const { data: metricsData, error: metricsError } = await supabase
        .from('real_time_analytics')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('recorded_at', { ascending: false });

      if (metricsError) {
        console.error('Error fetching metrics:', metricsError);
        setError(metricsError.message);
      } else {
        setMetrics(metricsData || []);
      }

      // Fetch analytics summary via edge function
      const { data: summaryResponse, error: summaryError } = await supabase.functions.invoke('backend-operations', {
        body: {
          operation: 'get_analytics_summary',
          workspaceId: activeWorkspace.id
        }
      });

      if (summaryError) {
        console.error('Error fetching summary:', summaryError);
        setError(summaryError.message);
      } else if (summaryResponse?.success) {
        setSummary(summaryResponse.data);
      }
    } catch (err) {
      console.error('Failed to fetch analytics data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  }, [activeWorkspace?.id]);

  const trackEvent = useCallback(async (
    event_type: string,
    event_category: string,
    event_data: any = {},
    page_url?: string,
    referrer?: string
  ) => {
    if (!activeWorkspace?.id) return;

    try {
      await supabase.functions.invoke('backend-operations', {
        body: {
          operation: 'track_analytics_event',
          data: {
            event_type,
            event_category,
            event_data,
            workspace_id: activeWorkspace.id,
            page_url: page_url || window.location.href,
            referrer: referrer || document.referrer,
            session_id: sessionStorage.getItem('session_id') || crypto.randomUUID()
          }
        }
      });

      // Store session ID for future events
      if (!sessionStorage.getItem('session_id')) {
        sessionStorage.setItem('session_id', crypto.randomUUID());
      }

      // Refresh metrics after tracking
      setTimeout(fetchMetrics, 1000);
    } catch (error) {
      console.error('Failed to track analytics event:', error);
    }
  }, [activeWorkspace?.id, fetchMetrics]);

  // Set up real-time subscription
  useEffect(() => {
    if (!activeWorkspace?.id) return;

    const channel = supabase
      .channel('real-time-analytics')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'real_time_analytics',
          filter: `workspace_id=eq.${activeWorkspace.id}`
        },
        () => {
          fetchMetrics();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeWorkspace?.id, fetchMetrics]);

  // Initial load
  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  return {
    metrics,
    summary,
    loading,
    error,
    trackEvent,
    refreshData: fetchMetrics
  };
};