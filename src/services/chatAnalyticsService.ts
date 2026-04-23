
import { supabase } from '@/integrations/supabase/client';

export interface ChatAnalyticsEvent {
  event_type: string;
  session_id: string;
  metadata?: Record<string, any>;
  timestamp: string;
}

export class ChatAnalyticsService {
  private static instance: ChatAnalyticsService;
  
  public static getInstance(): ChatAnalyticsService {
    if (!ChatAnalyticsService.instance) {
      ChatAnalyticsService.instance = new ChatAnalyticsService();
    }
    return ChatAnalyticsService.instance;
  }

  async trackEvent(eventType: string, data: Record<string, any>): Promise<void> {
    try {
      const event: Omit<ChatAnalyticsEvent, 'timestamp'> = {
        event_type: eventType,
        session_id: data.sessionId || 'unknown',
        metadata: data
      };

      console.log('Tracking chat event:', event);
      // Note: Actual database storage would require proper table setup
    } catch (error) {
      console.error('Failed to track chat event:', error);
    }
  }

  async trackChatSession(sessionId: string, metadata?: Record<string, any>): Promise<void> {
    await this.trackEvent('chat_session_started', {
      sessionId,
      ...metadata
    });
  }

  async trackMessageSent(sessionId: string, messageType: string, metadata?: Record<string, any>): Promise<void> {
    await this.trackEvent('message_sent', {
      sessionId,
      messageType,
      ...metadata
    });
  }

  async trackFileUpload(sessionId: string, fileType: string, fileSize: number): Promise<void> {
    await this.trackEvent('file_uploaded', {
      sessionId,
      fileType,
      fileSize
    });
  }

  async getSessionAnalytics(sessionId: string): Promise<any[]> {
    try {
      // Mock analytics data for now
      return [
        { event_type: 'session_started', timestamp: new Date().toISOString() },
        { event_type: 'message_sent', timestamp: new Date().toISOString() }
      ];
    } catch (error) {
      console.error('Failed to get session analytics:', error);
      return [];
    }
  }
}

export const chatAnalyticsService = ChatAnalyticsService.getInstance();
