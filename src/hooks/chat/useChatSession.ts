
import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ChatMessage } from '@/types/sales';

export const useChatSession = () => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const createSession = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('chat_sessions')
        .insert({
          visitor_id: `visitor-${Date.now()}`,
          status: 'active'
        })
        .select()
        .single();

      if (error) throw error;
      setSessionId(data.id);
      return data.id;
    } catch (error) {
      console.error('Error creating chat session:', error);
      return null;
    }
  }, []);

  const loadMessages = useCallback(async (sessionId: string) => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      
      // Type cast the database response to match our ChatMessage interface
      const typedMessages: ChatMessage[] = (data || []).map(msg => ({
        id: msg.id,
        content: msg.content,
        message_type: msg.message_type as 'user' | 'assistant',
        created_at: msg.created_at,
        session_id: msg.session_id,
        metadata: msg.metadata || {}
      }));
      
      setMessages(typedMessages);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  }, []);

  const addMessage = useCallback(async (content: string, type: 'user' | 'assistant', currentSessionId?: string) => {
    const activeSessionId = currentSessionId || sessionId;
    if (!activeSessionId) return null;

    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .insert({
          session_id: activeSessionId,
          content,
          message_type: type
        })
        .select()
        .single();

      if (error) throw error;
      
      // Type cast the response and add to messages
      const typedMessage: ChatMessage = {
        id: data.id,
        content: data.content,
        message_type: data.message_type as 'user' | 'assistant',
        created_at: data.created_at,
        session_id: data.session_id,
        metadata: data.metadata || {}
      };
      
      setMessages(prev => [...prev, typedMessage]);
      return typedMessage;
    } catch (error) {
      console.error('Error adding message:', error);
      return null;
    }
  }, [sessionId]);

  return {
    sessionId,
    messages,
    isLoading,
    setIsLoading,
    createSession,
    loadMessages,
    addMessage,
    setMessages
  };
};
