import { useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from './useWorkspace';

export interface EventPayload {
  event_id: string;
  event_type: string;
  entity_type: string;
  entity_id: string;
  tenant_id: string;
  actor_id?: string;
  occurred_at: string;
  trace_id: string;
  data: Record<string, any>;
}

export interface EventHandler {
  (event: EventPayload): void | Promise<void>;
}

export interface EventSubscription {
  unsubscribe: () => void;
}

export const useEventBus = () => {
  const { activeWorkspace } = useWorkspace();
  const subscriptionsRef = useRef<Map<string, EventHandler[]>>(new Map());
  const channelRef = useRef<any>(null);

  // Subscribe to events
  const subscribe = useCallback((eventPattern: string, handler: EventHandler): EventSubscription => {
    const handlers = subscriptionsRef.current.get(eventPattern) || [];
    handlers.push(handler);
    subscriptionsRef.current.set(eventPattern, handlers);

    return {
      unsubscribe: () => {
        const currentHandlers = subscriptionsRef.current.get(eventPattern) || [];
        const index = currentHandlers.indexOf(handler);
        if (index > -1) {
          currentHandlers.splice(index, 1);
          if (currentHandlers.length === 0) {
            subscriptionsRef.current.delete(eventPattern);
          } else {
            subscriptionsRef.current.set(eventPattern, currentHandlers);
          }
        }
      }
    };
  }, []);

  // Publish event to outbox
  const publishEvent = useCallback(async (
    eventType: string,
    entityType: string,
    entityId: string,
    eventData: Record<string, any>
  ) => {
    if (!activeWorkspace?.id) {
      console.warn('Cannot publish event: no active workspace');
      return;
    }

    try {
      const { error } = await supabase
        .from('event_outbox')
        .insert({
          tenant_id: activeWorkspace.id,
          event_type: eventType,
          entity_type: entityType,
          entity_id: entityId,
          event_data: eventData,
          occurred_at: new Date().toISOString()
        });

      if (error) {
        console.error('Failed to publish event:', error);
        throw error;
      }

      console.log(`Published event: ${eventType} for ${entityType}:${entityId}`);
    } catch (error) {
      console.error('Error publishing event:', error);
      throw error;
    }
  }, [activeWorkspace?.id]);

  // Set up realtime subscription
  useEffect(() => {
    if (!activeWorkspace?.id) return;

    const channel = supabase
      .channel(`events:${activeWorkspace.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'event_outbox',
          filter: `tenant_id=eq.${activeWorkspace.id}`
        },
        (payload) => {
          console.log('Received event from database:', payload);
          
          const eventData = payload.new as any;
          if (!eventData) return;

          const event: EventPayload = {
            event_id: eventData.id,
            event_type: eventData.event_type,
            entity_type: eventData.entity_type,
            entity_id: eventData.entity_id,
            tenant_id: eventData.tenant_id,
            actor_id: eventData.actor_id,
            occurred_at: eventData.occurred_at,
            trace_id: eventData.trace_id,
            data: eventData.event_data || {}
          };

          // Dispatch to matching subscribers
          subscriptionsRef.current.forEach((handlers, pattern) => {
            if (matchesPattern(event.event_type, pattern)) {
              handlers.forEach(handler => {
                try {
                  handler(event);
                } catch (error) {
                  console.error(`Error in event handler for ${pattern}:`, error);
                }
              });
            }
          });
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [activeWorkspace?.id]);

  // Clean up subscriptions on unmount
  useEffect(() => {
    return () => {
      subscriptionsRef.current.clear();
    };
  }, []);

  return {
    subscribe,
    publishEvent,
    isConnected: !!channelRef.current
  };
};

// Helper function to match event patterns
function matchesPattern(eventType: string, pattern: string): boolean {
  // Convert pattern to regex
  // Supports wildcards: exec.* matches exec.kpi.created, exec.initiative.updated, etc.
  const regexPattern = pattern
    .replace(/\./g, '\\.')
    .replace(/\*/g, '.*');
  
  const regex = new RegExp(`^${regexPattern}$`);
  return regex.test(eventType);
}