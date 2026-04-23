
import { supabase } from '@/integrations/supabase/client';
import { ChatMessage } from '@/types/chat';
import { WebSocketMessage } from '@/hooks/useWebSocketConnection';

export interface RealTimeMessage extends ChatMessage {
  delivery_status?: 'sent' | 'delivered' | 'read';
  read_at?: string;
  delivered_at?: string;
}

export class RealTimeMessageService {
  private static instance: RealTimeMessageService;
  
  public static getInstance(): RealTimeMessageService {
    if (!RealTimeMessageService.instance) {
      RealTimeMessageService.instance = new RealTimeMessageService();
    }
    return RealTimeMessageService.instance;
  }

  async saveMessageWithStatus(message: Omit<ChatMessage, 'id' | 'created_at'>): Promise<RealTimeMessage | null> {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .insert({
          session_id: message.session_id,
          content: message.content,
          message_type: message.message_type,
          metadata: {
            ...message.metadata,
            delivery_status: 'sent',
            sent_at: new Date().toISOString()
          }
        })
        .select()
        .single();

      if (error) {
        console.error('Error saving real-time message:', error);
        return null;
      }

      return data as RealTimeMessage;
    } catch (error) {
      console.error('Real-time message persistence error:', error);
      return null;
    }
  }

  async updateMessageStatus(messageId: string, status: 'delivered' | 'read'): Promise<boolean> {
    try {
      const updateData: any = {
        [`${status}_at`]: new Date().toISOString()
      };

      if (status === 'delivered') {
        updateData.metadata = { delivery_status: 'delivered' };
      } else if (status === 'read') {
        updateData.metadata = { delivery_status: 'read' };
      }

      const { error } = await supabase
        .from('chat_messages')
        .update(updateData)
        .eq('id', messageId);

      return !error;
    } catch (error) {
      console.error('Error updating message status:', error);
      return false;
    }
  }

  async getUnreadMessages(sessionId: string, userId: string): Promise<RealTimeMessage[]> {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('session_id', sessionId)
        .neq('metadata->>user_id', userId)
        .is('read_at', null)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching unread messages:', error);
        return [];
      }

      return data as RealTimeMessage[];
    } catch (error) {
      console.error('Error fetching unread messages:', error);
      return [];
    }
  }

  async subscribeToRealTimeUpdates(
    sessionId: string,
    onMessage: (message: RealTimeMessage) => void,
    onStatusUpdate: (messageId: string, status: string) => void
  ) {
    const channel = supabase
      .channel(`realtime_messages_${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `session_id=eq.${sessionId}`
        },
        (payload) => {
          console.log('New message received:', payload.new);
          onMessage(payload.new as RealTimeMessage);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'chat_messages',
          filter: `session_id=eq.${sessionId}`
        },
        (payload) => {
          console.log('Message status updated:', payload.new);
          const message = payload.new as RealTimeMessage;
          if (message.delivery_status) {
            onStatusUpdate(message.id, message.delivery_status);
          }
        }
      )
      .subscribe();

    return channel;
  }

  async broadcastWebSocketMessage(message: WebSocketMessage): Promise<void> {
    try {
      // This would integrate with your WebSocket service
      console.log('Broadcasting WebSocket message:', message);
      
      // In a real implementation, you might use Supabase Realtime
      // or a custom WebSocket server to broadcast the message
    } catch (error) {
      console.error('Error broadcasting WebSocket message:', error);
    }
  }
}

export const realTimeMessageService = RealTimeMessageService.getInstance();
