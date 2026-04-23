import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface SecurityEvent {
  id: string;
  event_type: string;
  user_id?: string;
  ip_address?: string;
  user_agent?: string;
  event_data: any;
  severity: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
}

export const useRealTimeSecurityEvents = () => {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial load
    loadEvents();

    // Set up real-time subscription
    const channel = supabase
      .channel('realtime-security-events')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'security_events'
      }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setEvents(prev => [payload.new as SecurityEvent, ...prev].slice(0, 100));
        } else if (payload.eventType === 'UPDATE') {
          setEvents(prev => prev.map(event => 
            event.id === payload.new.id ? payload.new as SecurityEvent : event
          ));
        } else if (payload.eventType === 'DELETE') {
          setEvents(prev => prev.filter(event => event.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('security_events')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      setEvents((data || []).map(event => ({
        ...event,
        severity: event.severity as 'low' | 'medium' | 'high' | 'critical'
      })));
    } catch (error) {
      console.error('Error loading security events:', error);
    } finally {
      setLoading(false);
    }
  };

  return { events, loading, refetch: loadEvents };
};