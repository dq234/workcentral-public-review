import { supabase } from '@/integrations/supabase/client';
import { ChatMessage } from '@/types/chat';

export interface PersistentMessage extends ChatMessage {
  attachments?: Array<{
    name: string;
    url: string;
    type: string;
    size: number;
  }>;
  read_at?: string;
  edited_at?: string;
  deleted_at?: string;
}

export interface ConversationExport {
  sessionId: string;
  participantCount: number;
  startTime: string;
  endTime: string;
  messageCount: number;
  messages: PersistentMessage[];
  summary?: string;
}

export class MessagePersistenceService {
  private static instance: MessagePersistenceService;
  
  public static getInstance(): MessagePersistenceService {
    if (!MessagePersistenceService.instance) {
      MessagePersistenceService.instance = new MessagePersistenceService();
    }
    return MessagePersistenceService.instance;
  }

  async saveMessage(message: Omit<ChatMessage, 'id' | 'created_at'>): Promise<ChatMessage | null> {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .insert({
          session_id: message.session_id,
          content: message.content,
          message_type: message.message_type,
          metadata: message.metadata || {},
          attachments: message.metadata?.attachments || []
        })
        .select()
        .single();

      if (error) {
        console.error('Error saving message:', error);
        return null;
      }

      return data as ChatMessage;
    } catch (error) {
      console.error('Message persistence error:', error);
      return null;
    }
  }

  async getConversationHistory(sessionId: string, limit: number = 50): Promise<PersistentMessage[]> {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true })
        .limit(limit);

      if (error) {
        console.error('Error fetching conversation history:', error);
        return [];
      }

      // Safely transform the data to match our interface
      return (data || []).map(item => ({
        id: item.id,
        session_id: item.session_id,
        content: item.content,
        message_type: item.message_type,
        created_at: item.created_at,
        metadata: item.metadata as Record<string, any> || {},
        attachments: Array.isArray(item.attachments) ? item.attachments as Array<{
          name: string;
          url: string;
          type: string;
          size: number;
        }> : [],
        function_calls: item.function_calls as Record<string, any> || {}
      })) as PersistentMessage[];
    } catch (error) {
      console.error('Error fetching conversation history:', error);
      return [];
    }
  }

  async searchMessages(query: string, sessionId?: string): Promise<PersistentMessage[]> {
    try {
      let queryBuilder = supabase
        .from('chat_messages')
        .select('*')
        .textSearch('content', query);

      if (sessionId) {
        queryBuilder = queryBuilder.eq('session_id', sessionId);
      }

      const { data, error } = await queryBuilder
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) {
        console.error('Error searching messages:', error);
        return [];
      }

      // Safely transform the data
      return (data || []).map(item => ({
        id: item.id,
        session_id: item.session_id,
        content: item.content,
        message_type: item.message_type,
        created_at: item.created_at,
        metadata: item.metadata as Record<string, any> || {},
        attachments: Array.isArray(item.attachments) ? item.attachments as Array<{
          name: string;
          url: string;
          type: string;
          size: number;
        }> : [],
        function_calls: item.function_calls as Record<string, any> || {}
      })) as PersistentMessage[];
    } catch (error) {
      console.error('Error searching messages:', error);
      return [];
    }
  }

  async exportConversation(sessionId: string, format: 'json' | 'csv' | 'txt' = 'json'): Promise<ConversationExport | null> {
    try {
      // Get session info
      const { data: session, error: sessionError } = await supabase
        .from('chat_sessions')
        .select('*')
        .eq('id', sessionId)
        .single();

      if (sessionError || !session) {
        console.error('Error fetching session:', sessionError);
        return null;
      }

      // Get all messages
      const messages = await this.getConversationHistory(sessionId, 1000);

      const exportData: ConversationExport = {
        sessionId,
        participantCount: 2, // User + AI (or agent)
        startTime: session.started_at,
        endTime: session.ended_at || new Date().toISOString(),
        messageCount: messages.length,
        messages,
        summary: this.generateConversationSummary(messages)
      };

      return exportData;
    } catch (error) {
      console.error('Error exporting conversation:', error);
      return null;
    }
  }

  private generateConversationSummary(messages: PersistentMessage[]): string {
    if (messages.length === 0) return 'No messages in this conversation.';

    const userMessages = messages.filter(m => m.message_type === 'user').length;
    const aiMessages = messages.filter(m => m.message_type === 'ai').length;
    const agentMessages = messages.filter(m => m.message_type === 'human_agent').length;

    let summary = `Conversation with ${userMessages} user messages`;
    
    if (aiMessages > 0) {
      summary += `, ${aiMessages} AI responses`;
    }
    
    if (agentMessages > 0) {
      summary += `, ${agentMessages} agent messages`;
    }

    // Add topics/keywords analysis
    const allContent = messages.map(m => m.content).join(' ').toLowerCase();
    const commonWords = this.extractKeywords(allContent);
    
    if (commonWords.length > 0) {
      summary += `. Key topics: ${commonWords.slice(0, 5).join(', ')}`;
    }

    return summary;
  }

  private extractKeywords(text: string): string[] {
    // Simple keyword extraction
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'can', 'may', 'might', 'must', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them']);
    
    const words = text
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3 && !stopWords.has(word))
      .reduce((acc, word) => {
        acc[word] = (acc[word] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

    return Object.entries(words)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word);
  }

  async markMessageAsRead(messageId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('chat_messages')
        .update({ 
          metadata: { read_at: new Date().toISOString() }
        })
        .eq('id', messageId);

      return !error;
    } catch (error) {
      console.error('Error marking message as read:', error);
      return false;
    }
  }

  async deleteMessage(messageId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('chat_messages')
        .update({ 
          metadata: { deleted_at: new Date().toISOString() },
          content: '[Message deleted]'
        })
        .eq('id', messageId);

      return !error;
    } catch (error) {
      console.error('Error deleting message:', error);
      return false;
    }
  }
}

export const messagePersistenceService = MessagePersistenceService.getInstance();

undefined
