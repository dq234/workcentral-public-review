import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useWorkspace } from './useWorkspace';

interface RealTimeEvent {
  id: string;
  type: string;
  workspace_id: string;
  data: any;
  timestamp: string;
  source: string;
  processed?: boolean;
}

interface EventHandler {
  id: string;
  eventType: string;
  handler: (event: RealTimeEvent) => void;
  filter?: (event: RealTimeEvent) => boolean;
}

interface EventBusStats {
  totalEvents: number;
  eventsLastMinute: number;
  activeHandlers: number;
  processedEvents: number;
  errorCount: number;
}

export const useRealTimeEventBus = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const [events, setEvents] = useState<RealTimeEvent[]>([]);
  const [handlers, setHandlers] = useState<EventHandler[]>([]);
  const [stats, setStats] = useState<EventBusStats>({
    totalEvents: 0,
    eventsLastMinute: 0,
    activeHandlers: 0,
    processedEvents: 0,
    errorCount: 0
  });
  const [isConnected, setIsConnected] = useState(false);
  const channelRef = useRef<any>(null);
  const eventQueueRef = useRef<RealTimeEvent[]>([]);

  // Initialize event bus connection
  useEffect(() => {
    if (!activeWorkspace?.id) return;

    console.log('[EventBus] Initializing connection for workspace:', activeWorkspace.id);

    const channel = supabase
      .channel(`workspace_${activeWorkspace.id}`)
      .on('broadcast', { event: 'realtime_update' }, (payload) => {
        const event = payload.payload as RealTimeEvent;
        console.log('[EventBus] Received event:', event);
        
        // Add to event queue for processing
        eventQueueRef.current.push(event);
        setEvents(prev => [event, ...prev.slice(0, 99)]); // Keep last 100 events
        
        // Update stats
        setStats(prev => ({
          ...prev,
          totalEvents: prev.totalEvents + 1,
          eventsLastMinute: prev.eventsLastMinute + 1
        }));

        // Process event with registered handlers
        processEvent(event);
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'real_time_activities',
        filter: `user_id=eq.${activeWorkspace.id}`
      }, (payload) => {
        console.log('[EventBus] Database change detected:', payload);
        
        const dbEvent: RealTimeEvent = {
          id: crypto.randomUUID(),
          type: 'database_change',
          workspace_id: activeWorkspace.id,
          data: {
            operation: payload.eventType,
            table: 'real_time_activities',
            record: payload.new || payload.old
          },
          timestamp: new Date().toISOString(),
          source: 'database'
        };

        eventQueueRef.current.push(dbEvent);
        setEvents(prev => [dbEvent, ...prev.slice(0, 99)]);
        processEvent(dbEvent);
      })
      .subscribe((status) => {
        console.log('[EventBus] Connection status:', status);
        setIsConnected(status === 'SUBSCRIBED');
      });

    channelRef.current = channel;

    return () => {
      console.log('[EventBus] Cleaning up connection');
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
      setIsConnected(false);
    };
  }, [activeWorkspace?.id]);

  // Process events with registered handlers
  const processEvent = useCallback((event: RealTimeEvent) => {
    handlers.forEach(handler => {
      try {
        // Check if handler is for this event type or wildcard
        if (handler.eventType === '*' || handler.eventType === event.type) {
          // Apply filter if present
          if (!handler.filter || handler.filter(event)) {
            handler.handler(event);
            setStats(prev => ({
              ...prev,
              processedEvents: prev.processedEvents + 1
            }));
          }
        }
      } catch (error) {
        console.error('[EventBus] Handler error:', error);
        setStats(prev => ({
          ...prev,
          errorCount: prev.errorCount + 1
        }));
      }
    });

    // Mark event as processed
    setEvents(prev => 
      prev.map(e => e.id === event.id ? { ...e, processed: true } : e)
    );
  }, [handlers]);

  // Register event handler
  const registerHandler = useCallback((
    eventType: string,
    handler: (event: RealTimeEvent) => void,
    filter?: (event: RealTimeEvent) => boolean
  ): string => {
    const handlerId = crypto.randomUUID();
    const newHandler: EventHandler = {
      id: handlerId,
      eventType,
      handler,
      filter
    };

    setHandlers(prev => [...prev, newHandler]);
    setStats(prev => ({
      ...prev,
      activeHandlers: prev.activeHandlers + 1
    }));

    console.log('[EventBus] Registered handler:', handlerId, 'for event type:', eventType);
    return handlerId;
  }, []);

  // Unregister event handler
  const unregisterHandler = useCallback((handlerId: string) => {
    setHandlers(prev => {
      const filtered = prev.filter(h => h.id !== handlerId);
      setStats(prevStats => ({
        ...prevStats,
        activeHandlers: filtered.length
      }));
      return filtered;
    });
    console.log('[EventBus] Unregistered handler:', handlerId);
  }, []);

  // Emit custom event
  const emitEvent = useCallback(async (
    eventType: string,
    data: any,
    source: string = 'client'
  ) => {
    if (!activeWorkspace?.id || !isConnected) {
      console.warn('[EventBus] Cannot emit event: not connected');
      return;
    }

    try {
      // Broadcast via real-time sync service
      await supabase.functions.invoke('realtime-data-sync', {
        body: {
          operation: 'broadcast_event',
          workspace_id: activeWorkspace.id,
          event_type: eventType,
          data: {
            ...data,
            source,
            emitted_by: user?.id,
            emitted_at: new Date().toISOString()
          }
        }
      });

      console.log('[EventBus] Emitted event:', eventType);
    } catch (error) {
      console.error('[EventBus] Failed to emit event:', error);
      setStats(prev => ({
        ...prev,
        errorCount: prev.errorCount + 1
      }));
    }
  }, [activeWorkspace?.id, user?.id, isConnected]);

  // Clear old events (keep performance optimal)
  const clearOldEvents = useCallback(() => {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    setEvents(prev => 
      prev.filter(event => new Date(event.timestamp) > oneHourAgo)
    );
  }, []);

  // Reset stats for events last minute
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        eventsLastMinute: 0
      }));
    }, 60000); // Reset every minute

    return () => clearInterval(interval);
  }, []);

  // Cleanup old events periodically
  useEffect(() => {
    const interval = setInterval(clearOldEvents, 5 * 60 * 1000); // Every 5 minutes
    return () => clearInterval(interval);
  }, [clearOldEvents]);

  // Get events by type
  const getEventsByType = useCallback((eventType: string, limit?: number) => {
    const filtered = events.filter(event => event.type === eventType);
    return limit ? filtered.slice(0, limit) : filtered;
  }, [events]);

  // Get recent events
  const getRecentEvents = useCallback((minutes: number = 10, limit?: number) => {
    const cutoff = new Date(Date.now() - minutes * 60 * 1000);
    const filtered = events.filter(event => new Date(event.timestamp) > cutoff);
    return limit ? filtered.slice(0, limit) : filtered;
  }, [events]);

  return {
    events,
    stats,
    isConnected,
    handlers: handlers.length,
    registerHandler,
    unregisterHandler,
    emitEvent,
    getEventsByType,
    getRecentEvents,
    clearOldEvents
  };
};
