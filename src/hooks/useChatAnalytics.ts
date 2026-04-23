
import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useChatAnalytics = () => {
  const trackChatEvent = useCallback(async (eventType: string, data: Record<string, any>) => {
    try {
      await supabase.from('analytics_events').insert({
        event_type: eventType,
        event_data: {
          ...data,
          timestamp: new Date().toISOString(),
          source: 'chat_widget'
        }
      });
    } catch (error) {
      console.error('Failed to track chat event:', error);
    }
  }, []);

  const trackSessionStart = useCallback(async (sessionId: string) => {
    await trackChatEvent('chat_session_start', { sessionId });
  }, [trackChatEvent]);

  const trackSessionEnd = useCallback(async (sessionId: string, duration: number) => {
    await trackChatEvent('chat_session_end', { sessionId, duration });
  }, [trackChatEvent]);

  const trackMessageSent = useCallback(async (sessionId: string, messageType: 'user' | 'ai', hasAttachment: boolean = false) => {
    await trackChatEvent('chat_message_sent', { 
      sessionId, 
      messageType, 
      hasAttachment 
    });
  }, [trackChatEvent]);

  const trackFileUpload = useCallback(async (sessionId: string, fileType: string, fileSize: number) => {
    await trackChatEvent('chat_file_upload', { 
      sessionId, 
      fileType, 
      fileSize 
    });
  }, [trackChatEvent]);

  const trackVoiceInput = useCallback(async (sessionId: string, duration: number) => {
    await trackChatEvent('chat_voice_input', { 
      sessionId, 
      duration 
    });
  }, [trackChatEvent]);

  const trackVoiceCallStart = useCallback(async (sessionId: string) => {
    await trackChatEvent('voice_call_start', { 
      sessionId,
      callType: 'webrtc'
    });
  }, [trackChatEvent]);

  const trackVoiceCallEnd = useCallback(async (sessionId: string, duration: number, endReason: string = 'user_ended') => {
    await trackChatEvent('voice_call_end', { 
      sessionId, 
      duration,
      endReason,
      callType: 'webrtc'
    });
  }, [trackChatEvent]);

  const trackVoiceCallQuality = useCallback(async (sessionId: string, qualityMetrics: {
    audioLevel?: number;
    connectionQuality?: 'excellent' | 'good' | 'poor';
    dropouts?: number;
  }) => {
    await trackChatEvent('voice_call_quality', { 
      sessionId,
      ...qualityMetrics
    });
  }, [trackChatEvent]);

  // Screen Sharing Analytics
  const trackScreenSharingStart = useCallback(async (sessionId: string, sharingDetails: {
    hasAudio?: boolean;
    videoSettings?: any;
  }) => {
    await trackChatEvent('screen_sharing_started', {
      sessionId,
      ...sharingDetails
    });
  }, [trackChatEvent]);

  const trackScreenSharingEnd = useCallback(async (sessionId: string, endReason: string = 'user_stopped') => {
    await trackChatEvent('screen_sharing_ended', {
      sessionId,
      endReason
    });
  }, [trackChatEvent]);

  const trackScreenSharingReceived = useCallback(async (sessionId: string, receivingDetails: {
    hasAudio?: boolean;
  }) => {
    await trackChatEvent('screen_sharing_received', {
      sessionId,
      ...receivingDetails
    });
  }, [trackChatEvent]);

  const trackScreenSharingError = useCallback(async (sessionId: string, error: string, errorType: string) => {
    await trackChatEvent('screen_sharing_error', {
      sessionId,
      error,
      errorType
    });
  }, [trackChatEvent]);

  return {
    trackChatEvent,
    trackSessionStart,
    trackSessionEnd,
    trackMessageSent,
    trackFileUpload,
    trackVoiceInput,
    trackVoiceCallStart,
    trackVoiceCallEnd,
    trackVoiceCallQuality,
    trackScreenSharingStart,
    trackScreenSharingEnd,
    trackScreenSharingReceived,
    trackScreenSharingError
  };
};
