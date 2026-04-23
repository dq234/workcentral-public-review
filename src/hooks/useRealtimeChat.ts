import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

interface ChatMessage {
  id: string;
  session_id: string;
  sender_id: string;
  sender_type: 'client' | 'recruiter' | 'system';
  message_type: 'text' | 'file' | 'system_notification' | 'progress_update';
  content: string;
  metadata: any;
  is_read: boolean;
  created_at: string;
}

interface ChatSession {
  id: string;
  client_project_id: string;
  client_user_id?: string;
  recruiter_id?: string;
  status: 'active' | 'paused' | 'closed';
  last_message_at: string;
  metadata: any;
  created_at: string;
  updated_at: string;
}

export const useRealtimeChat = (sessionId?: string) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const wsRef = useRef<WebSocket | null>(null);

  // Real-time message subscription
  useEffect(() => {
    if (!sessionId) return;

    const channel = supabase
      .channel(`chat_session_${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'client_chat_messages',
          filter: `session_id=eq.${sessionId}`
        },
        (payload) => {
          const newMessage = payload.new as ChatMessage;
          setMessages(prev => [...prev, newMessage]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionId]);

  // WebSocket connection for real-time features
  useEffect(() => {
    if (!user) return;

    const connectWebSocket = () => {
      const wsUrl = `wss://hlfjigpwjrxxjowzealr.functions.supabase.co/functions/v1/realtime-client-chat`;
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('Chat WebSocket connected');
        setIsConnected(true);
        
        if (sessionId) {
          wsRef.current?.send(JSON.stringify({
            type: 'join_session',
            session_id: sessionId,
            user_id: user.id
          }));
        }
      };

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          switch (data.type) {
            case 'new_message':
              // Messages are already handled by Supabase realtime
              break;
            case 'user_typing':
              if (data.user_id !== user.id) {
                setTypingUsers(prev => 
                  data.typing 
                    ? [...prev.filter(id => id !== data.user_id), data.user_id]
                    : prev.filter(id => id !== data.user_id)
                );
              }
              break;
            case 'error':
              console.error('Chat error:', data.message);
              toast.error(data.message);
              break;
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      wsRef.current.onclose = () => {
        console.log('Chat WebSocket disconnected');
        setIsConnected(false);
        // Reconnect after 3 seconds
        setTimeout(connectWebSocket, 3000);
      };

      wsRef.current.onerror = (error) => {
        console.error('Chat WebSocket error:', error);
        setIsConnected(false);
      };
    };

    connectWebSocket();

    return () => {
      wsRef.current?.close();
    };
  }, [user, sessionId]);

  // Load chat sessions
  const loadSessions = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('client_chat_sessions')
        .select(`
          *,
          client_projects (
            client_name,
            company_name,
            project_title
          )
        `)
        .order('last_message_at', { ascending: false });

      if (error) throw error;
      setSessions((data || []) as ChatSession[]);
    } catch (error) {
      console.error('Error loading chat sessions:', error);
      toast.error('Failed to load chat sessions');
    }
  }, [user]);

  // Load messages for a session
  const loadMessages = useCallback(async (sessionId: string) => {
    try {
      const { data, error } = await supabase
        .from('client_chat_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages((data || []) as ChatMessage[]);
    } catch (error) {
      console.error('Error loading messages:', error);
      toast.error('Failed to load messages');
    }
  }, []);

  // Send message
  const sendMessage = useCallback(async (
    sessionId: string, 
    content: string, 
    messageType: ChatMessage['message_type'] = 'text',
    metadata: any = {}
  ) => {
    if (!user || !wsRef.current || !isConnected) {
      toast.error('Not connected to chat');
      return;
    }

    try {
      // Determine sender type based on user context
      const senderType = 'recruiter'; // This would be determined by user role

      wsRef.current.send(JSON.stringify({
        type: 'send_message',
        session_id: sessionId,
        sender_id: user.id,
        sender_type: senderType,
        content,
        message_type: messageType,
        metadata
      }));
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    }
  }, [user, isConnected]);

  // Typing indicators
  const startTyping = useCallback((sessionId: string) => {
    if (!wsRef.current || !user) return;
    
    wsRef.current.send(JSON.stringify({
      type: 'typing_start',
      session_id: sessionId,
      user_id: user.id
    }));
    setIsTyping(true);
  }, [user]);

  const stopTyping = useCallback((sessionId: string) => {
    if (!wsRef.current || !user) return;
    
    wsRef.current.send(JSON.stringify({
      type: 'typing_stop',
      session_id: sessionId,
      user_id: user.id
    }));
    setIsTyping(false);
  }, [user]);

  // Mark messages as read
  const markAsRead = useCallback(async (sessionId: string) => {
    if (!wsRef.current || !user) return;

    wsRef.current.send(JSON.stringify({
      type: 'mark_read',
      session_id: sessionId,
      user_id: user.id
    }));
  }, [user]);

  // Create new chat session
  const createChatSession = useCallback(async (clientProjectId: string, recruiterId?: string) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('client_chat_sessions')
        .insert({
          client_project_id: clientProjectId,
          recruiter_id: recruiterId || user.id,
          status: 'active'
        })
        .select()
        .single();

      if (error) throw error;
      
      // Reload sessions
      await loadSessions();
      
      return data;
    } catch (error) {
      console.error('Error creating chat session:', error);
      toast.error('Failed to create chat session');
      return null;
    }
  }, [user, loadSessions]);

  return {
    messages,
    sessions,
    isConnected,
    isTyping,
    typingUsers,
    loadSessions,
    loadMessages,
    sendMessage,
    startTyping,
    stopTyping,
    markAsRead,
    createChatSession
  };
};