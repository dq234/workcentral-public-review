import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface SecurityEvent {
  id: string;
  eventType: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  userId?: string;
  ipAddress?: string;
  userAgent?: string;
  eventData: any;
}

interface ThreatMetrics {
  activeThreats: number;
  criticalThreats: number;
  highThreats: number;
  timeline: Array<{
    time: string;
    threats: number;
  }>;
  categories: Array<{
    name: string;
    count: number;
    severity: string;
  }>;
}

export const useSecurityEvents = () => {
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [threatMetrics, setThreatMetrics] = useState<ThreatMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSecurityEvents = async () => {
    try {
      setIsLoading(true);
      
      // Fetch recent security events
      const { data: events, error: eventsError } = await supabase
        .from('security_events')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (eventsError) throw eventsError;

      const formattedEvents: SecurityEvent[] = (events || []).map(event => ({
        id: event.id,
        eventType: event.event_type || 'Unknown Event',
        description: (event.event_data as any)?.description || 'Security event detected',
        severity: (event.severity as 'low' | 'medium' | 'high' | 'critical') || 'medium',
        timestamp: event.created_at,
        userId: event.user_id,
        ipAddress: event.ip_address,
        userAgent: event.user_agent,
        eventData: event.event_data
      }));

      setSecurityEvents(formattedEvents);

      // Calculate threat metrics
      const now = new Date();
      const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      
      const recentEvents = formattedEvents.filter(
        event => new Date(event.timestamp) >= last24Hours
      );

      const activeThreats = recentEvents.length;
      const criticalThreats = recentEvents.filter(e => e.severity === 'critical').length;
      const highThreats = recentEvents.filter(e => e.severity === 'high').length;

      // Generate timeline data (last 12 hours)
      const timeline = Array.from({ length: 12 }, (_, i) => {
        const hour = new Date(now.getTime() - (11 - i) * 60 * 60 * 1000);
        const hourStart = new Date(hour.getFullYear(), hour.getMonth(), hour.getDate(), hour.getHours());
        const hourEnd = new Date(hourStart.getTime() + 60 * 60 * 1000);
        
        const hourEvents = recentEvents.filter(
          event => {
            const eventTime = new Date(event.timestamp);
            return eventTime >= hourStart && eventTime < hourEnd;
          }
        );

        return {
          time: hour.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          threats: hourEvents.length
        };
      });

      // Generate categories data
      const categoryMap = new Map();
      recentEvents.forEach(event => {
        const category = event.eventType;
        const existing = categoryMap.get(category) || { name: category, count: 0, severity: event.severity };
        existing.count += 1;
        // Keep the highest severity for this category
        if (getSeverityWeight(event.severity) > getSeverityWeight(existing.severity)) {
          existing.severity = event.severity;
        }
        categoryMap.set(category, existing);
      });

      const categories = Array.from(categoryMap.values());

      setThreatMetrics({
        activeThreats,
        criticalThreats,
        highThreats,
        timeline,
        categories
      });

    } catch (err) {
      console.error('Error fetching security events:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch security events');
    } finally {
      setIsLoading(false);
    }
  };

  const getSeverityWeight = (severity: string): number => {
    switch (severity) {
      case 'critical': return 4;
      case 'high': return 3;
      case 'medium': return 2;
      case 'low': return 1;
      default: return 0;
    }
  };

  useEffect(() => {
    fetchSecurityEvents();

    // Set up real-time subscription for security events
    const channel = supabase
      .channel('security_events_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'security_events'
        },
        () => {
          fetchSecurityEvents();
        }
      )
      .subscribe();

    // Refresh data every 30 seconds
    const interval = setInterval(fetchSecurityEvents, 30000);

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, []);

  return {
    securityEvents,
    threatMetrics,
    isLoading,
    error,
    refetch: fetchSecurityEvents
  };
};
