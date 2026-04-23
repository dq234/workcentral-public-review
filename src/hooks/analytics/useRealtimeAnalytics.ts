import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';

interface RealtimeMetrics {
  activeUsers: number;
  pageViews: number;
  conversions: number;
  responseTime: number;
  errorRate: number;
  systemLoad: number;
  timestamp: string;
}

interface RealtimeEvent {
  type: string;
  eventType?: string;
  eventData?: any;
  data?: RealtimeMetrics;
  workspaceId?: string;
  timestamp: string;
}

interface UseRealtimeAnalyticsReturn {
  metrics: RealtimeMetrics | null;
  isConnected: boolean;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error';
  events: RealtimeEvent[];
  trackEvent: (eventType: string, eventData: any) => void;
  reconnect: () => void;
}

export const useRealtimeAnalytics = (): UseRealtimeAnalyticsReturn => {
  const { activeWorkspace } = useWorkspace();
  const [metrics, setMetrics] = useState<RealtimeMetrics | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const [events, setEvents] = useState<RealtimeEvent[]>([]);
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = useCallback(async () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    try {
      setConnectionStatus('connecting');
      console.log('[Real-time Analytics] Connecting to WebSocket...');

      // Use the full Supabase project URL for WebSocket connection
      const wsUrl = 'wss://hlfjigpwjrxxjowzealr.functions.supabase.co/functions/v1/realtime-analytics';
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = async () => {
        console.log('[Real-time Analytics] WebSocket connected');
        setIsConnected(true);
        setConnectionStatus('connected');
        reconnectAttemptsRef.current = 0;

        // Authenticate with Supabase session
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.access_token) {
          wsRef.current?.send(JSON.stringify({
            type: 'authenticate',
            token: session.access_token
          }));
        }

        // Subscribe to workspace if available
        if (activeWorkspace?.id) {
          wsRef.current?.send(JSON.stringify({
            type: 'subscribe_workspace',
            workspaceId: activeWorkspace.id
          }));
        }

        // Start ping interval
        pingIntervalRef.current = setInterval(() => {
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ type: 'ping' }));
          }
        }, 30000);
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message: RealtimeEvent = JSON.parse(event.data);
          console.log('[Real-time Analytics] Received:', message.type);

          switch (message.type) {
            case 'initial_metrics':
            case 'metrics_update':
            case 'workspace_metrics':
              if (message.data) {
                setMetrics(message.data);
              }
              break;
            
            case 'new_event':
              setEvents(prev => [message, ...prev.slice(0, 99)]); // Keep last 100 events
              break;
            
            case 'authenticated':
              console.log('[Real-time Analytics] Authenticated successfully');
              break;
            
            case 'pong':
              // Keep connection alive
              break;
            
            case 'auth_error':
            case 'subscription_error':
              console.error('[Real-time Analytics] Error:', message);
              break;
            
            default:
              console.log('[Real-time Analytics] Unknown message type:', message.type);
          }
        } catch (error) {
          console.error('[Real-time Analytics] Error parsing message:', error);
        }
      };

      wsRef.current.onclose = (event) => {
        console.log('[Real-time Analytics] WebSocket closed:', event.code, event.reason);
        setIsConnected(false);
        setConnectionStatus('disconnected');
        
        if (pingIntervalRef.current) {
          clearInterval(pingIntervalRef.current);
          pingIntervalRef.current = null;
        }

        // Attempt to reconnect if not a manual close
        if (event.code !== 1000 && reconnectAttemptsRef.current < maxReconnectAttempts) {
          const delay = Math.pow(2, reconnectAttemptsRef.current) * 1000; // Exponential backoff
          console.log(`[Real-time Analytics] Reconnecting in ${delay}ms (attempt ${reconnectAttemptsRef.current + 1})`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttemptsRef.current++;
            connect();
          }, delay);
        } else if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
          setConnectionStatus('error');
          console.error('[Real-time Analytics] Max reconnection attempts reached');
        }
      };

      wsRef.current.onerror = (error) => {
        console.error('[Real-time Analytics] WebSocket error:', error);
        setConnectionStatus('error');
      };

    } catch (error) {
      console.error('[Real-time Analytics] Connection error:', error);
      setConnectionStatus('error');
    }
  }, [activeWorkspace?.id]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (pingIntervalRef.current) {
      clearInterval(pingIntervalRef.current);
      pingIntervalRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close(1000, 'User disconnect');
      wsRef.current = null;
    }

    setIsConnected(false);
    setConnectionStatus('disconnected');
    reconnectAttemptsRef.current = 0;
  }, []);

  const trackEvent = useCallback((eventType: string, eventData: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN && activeWorkspace?.id) {
      wsRef.current.send(JSON.stringify({
        type: 'track_event',
        workspaceId: activeWorkspace.id,
        eventType,
        eventData: {
          ...eventData,
          sessionId: sessionStorage.getItem('wc_session_id') || crypto.randomUUID(),
          timestamp: new Date().toISOString()
        }
      }));
    }
  }, [activeWorkspace?.id]);

  const reconnect = useCallback(() => {
    disconnect();
    setTimeout(connect, 1000);
  }, [connect, disconnect]);

  // Initialize connection
  useEffect(() => {
    connect();
    return disconnect;
  }, [connect, disconnect]);

  // Reconnect when workspace changes
  useEffect(() => {
    if (isConnected && activeWorkspace?.id) {
      wsRef.current?.send(JSON.stringify({
        type: 'subscribe_workspace',
        workspaceId: activeWorkspace.id
      }));
    }
  }, [activeWorkspace?.id, isConnected]);

  // Set up Supabase realtime subscriptions for database changes
  useEffect(() => {
    if (!activeWorkspace?.id) return;

    console.log('[Real-time Analytics] Setting up Supabase realtime subscriptions');

    // Subscribe to analytics events
    const eventsChannel = supabase
      .channel('analytics_events_realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'analytics_events',
          filter: `workspace_id=eq.${activeWorkspace.id}`
        },
        (payload) => {
          console.log('[Real-time Analytics] New event from DB:', payload);
          setEvents(prev => [{
            type: 'database_event',
            eventType: payload.new.event_type,
            eventData: payload.new.event_data,
            timestamp: payload.new.created_at
          }, ...prev.slice(0, 99)]);
        }
      )
      .subscribe();

    // Subscribe to visitor sessions
    const sessionsChannel = supabase
      .channel('visitor_sessions_realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'visitor_sessions'
        },
        (payload) => {
          console.log('[Real-time Analytics] Session update:', payload);
          // Trigger metrics refresh
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            trackEvent('session_update', { sessionData: payload });
          }
        }
      )
      .subscribe();

    return () => {
      console.log('[Real-time Analytics] Cleaning up Supabase subscriptions');
      eventsChannel.unsubscribe();
      sessionsChannel.unsubscribe();
    };
  }, [activeWorkspace?.id, trackEvent]);

  return {
    metrics,
    isConnected,
    connectionStatus,
    events,
    trackEvent,
    reconnect
  };
};
