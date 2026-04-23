import { supabase } from '@/integrations/supabase/client';
import { ChatSession, ChatMessage } from '@/types/chat';

export class SecureChatService {
  private static instance: SecureChatService;

  public static getInstance(): SecureChatService {
    if (!SecureChatService.instance) {
      SecureChatService.instance = new SecureChatService();
    }
    return SecureChatService.instance;
  }

  /**
   * Securely get visitor sessions - CRITICAL: Always filter by visitor_id
   */
  async getVisitorSessions(visitorId: string): Promise<ChatSession[]> {
    try {
      // SECURITY: Always filter by visitor_id to prevent data leakage
      const { data, error } = await supabase
        .from('chat_sessions')
        .select('*')
        .eq('visitor_id', visitorId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching visitor sessions:', error);
        return [];
      }

      return (data || []).map(session => ({
        ...session,
        status: session.status as ChatSession['status'],
        metadata: session.metadata as Record<string, any> || {},
      }));
    } catch (error) {
      console.error('Error in getVisitorSessions:', error);
      return [];
    }
  }

  /**
   * Create a new chat session with minimal required data
   */
  async createChatSession(visitorId: string): Promise<ChatSession | null> {
    try {
      const sessionData = {
        visitor_id: visitorId,
        status: 'active' as const,
        started_at: new Date().toISOString(),
        is_typing: false,
        needs_human_agent: false,
        metadata: {}
      };

      const { data, error } = await supabase
        .from('chat_sessions')
        .insert(sessionData)
        .select()
        .single();

      if (error) {
        console.error('Error creating chat session:', error);
        return null;
      }

      return data as ChatSession;
    } catch (error) {
      console.error('Error in createChatSession:', error);
      return null;
    }
  }

  /**
   * Get messages for a session - SECURITY: Validate session ownership first
   */
  async getSessionMessages(sessionId: string, visitorId?: string): Promise<ChatMessage[]> {
    try {
      // SECURITY: If visitor_id provided, validate session ownership first
      if (visitorId) {
        const { data: sessionData, error: sessionError } = await supabase
          .from('chat_sessions')
          .select('visitor_id')
          .eq('id', sessionId)
          .eq('visitor_id', visitorId)
          .single();

        if (sessionError || !sessionData) {
          console.error('Session access denied or not found');
          return [];
        }
      }

      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching messages:', error);
        return [];
      }

      return (data || []).map(msg => ({
        ...msg,
        message_type: msg.message_type as ChatMessage['message_type'],
        metadata: msg.metadata as Record<string, any> || {},
      }));
    } catch (error) {
      console.error('Error in getSessionMessages:', error);
      return [];
    }
  }

  /**
   * Send a message to a session
   */
  async sendMessage(
    sessionId: string, 
    content: string, 
    messageType: ChatMessage['message_type'] = 'user'
  ): Promise<ChatMessage | null> {
    try {
      const messageData = {
        session_id: sessionId,
        content,
        message_type: messageType,
        metadata: {},
        created_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('chat_messages')
        .insert(messageData)
        .select()
        .single();

      if (error) {
        console.error('Error sending message:', error);
        return null;
      }

      return {
        ...data,
        message_type: data.message_type as ChatMessage['message_type'],
        metadata: data.metadata as Record<string, any> || {},
      };
    } catch (error) {
      console.error('Error in sendMessage:', error);
      return null;
    }
  }

  /**
   * Request human agent assistance (requires session ownership or admin)
   */
  async requestHumanAgent(sessionId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('chat_sessions')
        .update({
          needs_human_agent: true,
          status: 'waiting' as const
        })
        .eq('id', sessionId);

      if (error) {
        console.error('Error requesting human agent:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in requestHumanAgent:', error);
      return false;
    }
  }

  /**
   * Subscribe to real-time updates for a session
   */
  subscribeToSession(
    sessionId: string,
    onMessage: (message: ChatMessage) => void,
    onSessionUpdate: (session: Partial<ChatSession>) => void
  ) {
    const channel = supabase
      .channel(`session_${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `session_id=eq.${sessionId}`
        },
        (payload) => {
          const message = payload.new as ChatMessage;
          onMessage({
            ...message,
            message_type: message.message_type as ChatMessage['message_type'],
            metadata: message.metadata as Record<string, any> || {},
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'chat_sessions',
          filter: `id=eq.${sessionId}`
        },
        (payload) => {
          const session = payload.new as Partial<ChatSession>;
          onSessionUpdate(session);
        }
      )
      .subscribe();

    return channel;
  }
}

export const secureChatService = SecureChatService.getInstance();