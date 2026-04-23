import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface RealtimeSyncEvent {
  id: string;
  event_type: string;
  event_data: any;
  target_users?: string[];
  workspace_id?: string;
  created_at: string;
}

export interface ActiveConnection {
  id: string;
  user_id: string;
  connection_id: string;
  workspace_id?: string;
  session_data: any;
  last_seen: string;
  is_active: boolean;
  user_agent?: string;
  ip_address?: string;
  created_at: string;
}

interface UseRealtimeSyncOptions {
  onEvent?: (event: RealtimeSyncEvent) => void;
  onConnectionChange?: (connections: ActiveConnection[]) => void;
  onNotification?: (notification: any) => void;
  onSystemEvent?: (event: any) => void;
  enablePresence?: boolean;
  enableNotifications?: boolean;
  enableSystemEvents?: boolean;
}

export const useRealtimeSync = (options: UseRealtimeSyncOptions = {}) => {
  const { user } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [activeConnections, setActiveConnections] = useState<ActiveConnection[]>([]);
  const [lastHeartbeat, setLastHeartbeat] = useState<Date>(new Date());
  const heartbeatInterval = useRef<NodeJS.Timeout>();
  const connectionId = useRef<string>(`conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  
  const {
    onEvent,
    onConnectionChange,
    onNotification,
    onSystemEvent,
    enablePresence = true,
    enableNotifications = true,
    enableSystemEvents = true
  } = options;

  // Register connection and heartbeat
  const registerConnection = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase.rpc('register_connection', {
        p_connection_id: connectionId.current,
        p_workspace_id: null, // Will be set based on user's profile
        p_session_data: {
          timestamp: new Date().toISOString(),
          page: window.location.pathname,
          user_agent: navigator.userAgent
        },
        p_user_agent: navigator.userAgent,
        p_ip_address: null // Will be filled by the server if needed
      });

      if (error) {
        console.error('Error registering connection:', error);
        return;
      }

      setIsConnected(true);
      setLastHeartbeat(new Date());
      
      // Start heartbeat
      if (heartbeatInterval.current) {
        clearInterval(heartbeatInterval.current);
      }
      
      heartbeatInterval.current = setInterval(async () => {
        try {
          await supabase.rpc('update_connection_status', {
            p_connection_id: connectionId.current,
            p_session_data: {
              timestamp: new Date().toISOString(),
              page: window.location.pathname
            }
          });
          setLastHeartbeat(new Date());
        } catch (error) {
          console.error('Heartbeat error:', error);
        }
      }, 30000); // 30 seconds

    } catch (error) {
      console.error('Error in registerConnection:', error);
    }
  };

  // Broadcast real-time event
  const broadcastEvent = async (
    eventType: string,
    eventData: any = {},
    targetUsers?: string[],
    workspaceId?: string
  ) => {
    try {
      const { data, error } = await supabase.rpc('broadcast_realtime_event', {
        p_event_type: eventType,
        p_event_data: eventData,
        p_target_users: targetUsers,
        p_workspace_id: workspaceId || null
      });

      if (error) {
        console.error('Error broadcasting event:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in broadcastEvent:', error);
      return null;
    }
  };

  // Setup real-time subscriptions
  useEffect(() => {
    if (!user || !isConnected) return;

    const channels: any[] = [];

    // Subscribe to sync events
    const syncChannel = supabase
      .channel('realtime-sync-events')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'real_time_sync_events'
        },
        (payload) => {
          const event = payload.new as RealtimeSyncEvent;
          
          // Check if event is targeted to this user
          if (event.target_users && event.target_users.length > 0) {
            if (!event.target_users.includes(user.id)) {
              return; // Not for this user
            }
          }

          // Skip workspace check for now
          
          onEvent?.(event);

          // Handle specific event types
          switch (event.event_type) {
            case 'notification':
              toast.info(event.event_data.message || 'New notification');
              break;
            case 'user_activity':
              // Handle user activity updates
              break;
            case 'system_alert':
              toast.warning(event.event_data.message || 'System alert');
              break;
            case 'dashboard_refresh':
              // Trigger dashboard refresh
              window.dispatchEvent(new CustomEvent('dashboard-refresh', { detail: event.event_data }));
              break;
          }
        }
      )
      .subscribe();

    channels.push(syncChannel);

    // Subscribe to active connections if presence is enabled
    if (enablePresence) {
      const connectionsChannel = supabase
        .channel('active-connections')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'active_connections'
          },
          async () => {
            // Fetch updated connections
            const { data: connections, error } = await supabase
              .from('active_connections')
              .select('*')
              .eq('is_active', true)
              .order('last_seen', { ascending: false });

            if (!error && connections) {
              setActiveConnections(connections);
              onConnectionChange?.(connections);
            }
          }
        )
        .subscribe();

      channels.push(connectionsChannel);
    }

    // Subscribe to notifications if enabled
    if (enableNotifications) {
      const notificationsChannel = supabase
        .channel('notifications')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'notifications',
            filter: `user_id=eq.${user.id}`
          },
          (payload) => {
            const notification = payload.new;
            onNotification?.(notification);
            
            // Show toast notification
            toast.info(notification.title, {
              description: notification.message
            });
          }
        )
        .subscribe();

      channels.push(notificationsChannel);
    }

    // Subscribe to system events if enabled
    if (enableSystemEvents) {
      const systemEventsChannel = supabase
        .channel('system-events')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'system_events'
          },
          (payload) => {
            const systemEvent = payload.new;
            
            // Check if this user is affected
            if (systemEvent.affected_users && systemEvent.affected_users.length > 0) {
              if (!systemEvent.affected_users.includes(user.id)) {
                return;
              }
            }

            onSystemEvent?.(systemEvent);

            // Show system notification based on severity
            switch (systemEvent.severity) {
              case 'critical':
                toast.error(systemEvent.event_data.message || 'Critical system event');
                break;
              case 'high':
                toast.warning(systemEvent.event_data.message || 'Important system event');
                break;
              case 'medium':
                toast.info(systemEvent.event_data.message || 'System event');
                break;
            }
          }
        )
        .subscribe();

      channels.push(systemEventsChannel);
    }

    return () => {
      // Cleanup subscriptions
      channels.forEach(channel => supabase.removeChannel(channel));
    };
  }, [user, isConnected, onEvent, onConnectionChange, onNotification, onSystemEvent, enablePresence, enableNotifications, enableSystemEvents]);

  // Initialize connection when user is available
  useEffect(() => {
    if (user && !isConnected) {
      registerConnection();
    }
  }, [user, isConnected]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (heartbeatInterval.current) {
        clearInterval(heartbeatInterval.current);
      }
    };
  }, []);

  // Handle page visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Page is hidden, reduce heartbeat frequency
        if (heartbeatInterval.current) {
          clearInterval(heartbeatInterval.current);
        }
      } else {
        // Page is visible, resume normal heartbeat
        if (user && isConnected) {
          registerConnection(); // Re-register with fresh heartbeat
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [user, isConnected]);

  return {
    isConnected,
    activeConnections,
    lastHeartbeat,
    connectionId: connectionId.current,
    broadcastEvent,
    registerConnection
  };
};