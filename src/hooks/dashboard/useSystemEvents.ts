import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface SystemEvent {
  id: string;
  eventType: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  source: string;
  affectedUsers?: number;
  metadata?: Record<string, any>;
}

interface EventStats {
  total: number;
  byType: Array<{ type: string; count: number }>;
  bySeverity: Array<{ severity: string; count: number }>;
  timeline: Array<{ timestamp: string; events: number }>;
}

export const useSystemEvents = (timeRange: string = '1h') => {
  const [events, setEvents] = useState<SystemEvent[]>([]);
  const [eventStats, setEventStats] = useState<EventStats | null>(null);
  const [criticalEvents, setCriticalEvents] = useState<SystemEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const computeEventStats = useCallback((eventList: SystemEvent[]): EventStats => {
    const typeMap = new Map<string, number>();
    const severityMap = new Map<string, number>();
    const timelineMap = new Map<string, number>();

    eventList.forEach(event => {
      typeMap.set(event.eventType, (typeMap.get(event.eventType) || 0) + 1);
      severityMap.set(event.severity, (severityMap.get(event.severity) || 0) + 1);
      const hour = new Date(event.timestamp).toISOString().slice(0, 13) + ':00:00.000Z';
      timelineMap.set(hour, (timelineMap.get(hour) || 0) + 1);
    });

    return {
      total: eventList.length,
      byType: Array.from(typeMap.entries()).map(([type, count]) => ({ type, count })),
      bySeverity: Array.from(severityMap.entries()).map(([severity, count]) => ({ severity, count })),
      timeline: Array.from(timelineMap.entries())
        .map(([timestamp, events]) => ({ timestamp, events }))
        .sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
    };
  }, []);

  const fetchSystemEvents = useCallback(async () => {
    try {
      setIsLoading(true);

      const timeRangeMs = timeRange === '15m' ? 15 * 60 * 1000 :
                         timeRange === '1h' ? 60 * 60 * 1000 :
                         timeRange === '6h' ? 6 * 60 * 60 * 1000 :
                         24 * 60 * 60 * 1000;

      const { data, error } = await supabase
        .from('system_events')
        .select('*')
        .gte('created_at', new Date(Date.now() - timeRangeMs).toISOString())
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('System events table not available:', error.message);
        setEvents([]);
        setEventStats({ total: 0, byType: [], bySeverity: [], timeline: [] });
        setCriticalEvents([]);
        return;
      }

      const transformedEvents: SystemEvent[] = (data || []).map((e: any) => ({
        id: e.id,
        eventType: e.event_type || 'unknown',
        message: e.message || '',
        severity: e.severity || 'low',
        timestamp: e.created_at,
        source: e.source || 'system',
        affectedUsers: e.affected_users,
        metadata: e.metadata
      }));

      const stats = computeEventStats(transformedEvents);
      const critical = transformedEvents.filter(e => e.severity === 'critical' || e.severity === 'high');

      setEvents(transformedEvents);
      setEventStats(stats);
      setCriticalEvents(critical);
    } catch (error) {
      console.error('Error fetching system events:', error);
      setEvents([]);
      setEventStats({ total: 0, byType: [], bySeverity: [], timeline: [] });
      setCriticalEvents([]);
    } finally {
      setIsLoading(false);
    }
  }, [timeRange, computeEventStats]);

  useEffect(() => {
    fetchSystemEvents();

    const channel = supabase
      .channel('system-events-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'system_events'
        },
        () => {
          fetchSystemEvents();
        }
      )
      .subscribe();

    const interval = setInterval(fetchSystemEvents, 30000);

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [fetchSystemEvents]);

  return {
    events,
    eventStats,
    criticalEvents,
    isLoading,
  };
};
