
import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface WebSocketMessage {
  type: 'message' | 'typing' | 'presence' | 'delivery_status' | 'read_receipt';
  sessionId: string;
  userId?: string;
  content?: string;
  messageId?: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface ConnectionStatus {
  connected: boolean;
  reconnecting: boolean;
  lastConnected?: Date;
  connectionAttempts: number;
}

export const useWebSocketConnection = (sessionId: string) => {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    connected: false,
    reconnecting: false,
    connectionAttempts: 0
  });
  
  const [messages, setMessages] = useState<WebSocketMessage[]>([]);
  const channelRef = useRef<any>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const heartbeatIntervalRef = useRef<NodeJS.Timeout>();

  const connect = useCallback(() => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
    }

    setConnectionStatus(prev => ({ 
      ...prev, 
      reconnecting: true,
      connectionAttempts: prev.connectionAttempts + 1
    }));

    const channel = supabase.channel(`chat_session_${sessionId}`, {
      config: {
        presence: { key: sessionId },
        broadcast: { self: true }
      }
    });

    channel
      .on('broadcast', { event: 'message' }, ({ payload }) => {
        console.log('Received WebSocket message:', payload);
        setMessages(prev => [...prev, payload as WebSocketMessage]);
      })
      .on('presence', { event: 'sync' }, () => {
        console.log('Presence sync');
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('User joined:', key, newPresences);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('User left:', key, leftPresences);
      })
      .subscribe((status) => {
        console.log('WebSocket status:', status);
        
        if (status === 'SUBSCRIBED') {
          setConnectionStatus({
            connected: true,
            reconnecting: false,
            lastConnected: new Date(),
            connectionAttempts: 0
          });

          // Start heartbeat
          heartbeatIntervalRef.current = setInterval(() => {
            channel.send({
              type: 'broadcast',
              event: 'heartbeat',
              payload: { sessionId, timestamp: new Date().toISOString() }
            });
          }, 30000); // Every 30 seconds

        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setConnectionStatus(prev => ({
            ...prev,
            connected: false,
            reconnecting: false
          }));

          // Attempt reconnection with exponential backoff
          const delay = Math.min(1000 * Math.pow(2, connectionStatus.connectionAttempts), 30000);
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, delay);
        }
      });

    channelRef.current = channel;
  }, [sessionId, connectionStatus.connectionAttempts]);

  const sendMessage = useCallback((message: Omit<WebSocketMessage, 'timestamp'>) => {
    if (!channelRef.current || !connectionStatus.connected) {
      console.warn('Cannot send message: WebSocket not connected');
      return false;
    }

    const fullMessage: WebSocketMessage = {
      ...message,
      timestamp: new Date().toISOString()
    };

    channelRef.current.send({
      type: 'broadcast',
      event: 'message',
      payload: fullMessage
    });

    return true;
  }, [connectionStatus.connected]);

  const disconnect = useCallback(() => {
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
    }
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }

    setConnectionStatus({
      connected: false,
      reconnecting: false,
      connectionAttempts: 0
    });
  }, []);

  // Auto-connect on mount
  useEffect(() => {
    connect();
    return disconnect;
  }, [sessionId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    connectionStatus,
    messages,
    sendMessage,
    connect,
    disconnect
  };
};
