import { useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/lib/logger';

export type KioskEventType = 
  | 'kiosk_session_start'
  | 'kiosk_step_viewed'
  | 'kiosk_step_completed'
  | 'kiosk_form_field_interaction'
  | 'kiosk_checkin_attempt'
  | 'kiosk_checkin_success'
  | 'kiosk_checkin_failed'
  | 'kiosk_error'
  | 'kiosk_abandoned'
  | 'kiosk_photo_captured'
  | 'kiosk_qr_scanned'
  | 'kiosk_express_checkin';

interface KioskEvent {
  event_type: KioskEventType;
  workspace_id: string;
  session_id: string;
  step?: number;
  metadata?: Record<string, any>;
}

/**
 * Hook for tracking kiosk events in the database
 * This provides granular analytics on kiosk usage and abandonment patterns
 */
export const useKioskEventTracking = (workspaceId: string) => {
  const sessionId = useRef<string>(`kiosk_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const sessionStartTime = useRef<number>(Date.now());
  const eventQueue = useRef<KioskEvent[]>([]);
  const flushTimeout = useRef<NodeJS.Timeout | null>(null);

  const flushEvents = useCallback(async () => {
    if (eventQueue.current.length === 0) return;
    
    const eventsToFlush = [...eventQueue.current];
    eventQueue.current = [];
    
    try {
      // Use analytics_events table which is designed for session-based tracking
      const { error } = await supabase
        .from('analytics_events')
        .insert(eventsToFlush.map(event => ({
          event_type: event.event_type,
          workspace_id: event.workspace_id,
          session_id: event.session_id,
          event_data: {
            step: event.step,
            ...event.metadata,
            session_duration_ms: Date.now() - sessionStartTime.current
          },
          created_at: new Date().toISOString()
        })));
        
      if (error) {
        logger.error('Failed to flush kiosk events', { error: error.message });
        // Re-add failed events to queue for retry
        eventQueue.current = [...eventsToFlush, ...eventQueue.current];
      } else {
        logger.debug('Kiosk events flushed successfully', { count: eventsToFlush.length });
      }
    } catch (err) {
      logger.error('Exception flushing kiosk events', { error: err });
      eventQueue.current = [...eventsToFlush, ...eventQueue.current];
    }
  }, []);

  const trackEvent = useCallback((
    eventType: KioskEventType,
    step?: number,
    metadata?: Record<string, any>
  ) => {
    const event: KioskEvent = {
      event_type: eventType,
      workspace_id: workspaceId,
      session_id: sessionId.current,
      step,
      metadata
    };
    
    eventQueue.current.push(event);
    logger.debug('Kiosk event tracked', { eventType, step, metadata });
    
    // Debounce flush - wait 2 seconds before flushing to batch events
    if (flushTimeout.current) {
      clearTimeout(flushTimeout.current);
    }
    flushTimeout.current = setTimeout(flushEvents, 2000);
    
    // For critical events, flush immediately
    if (['kiosk_checkin_success', 'kiosk_checkin_failed', 'kiosk_abandoned'].includes(eventType)) {
      clearTimeout(flushTimeout.current);
      flushEvents();
    }
  }, [workspaceId, flushEvents]);

  const trackSessionStart = useCallback(() => {
    sessionStartTime.current = Date.now();
    trackEvent('kiosk_session_start', 0, {
      user_agent: navigator.userAgent,
      screen_width: window.innerWidth,
      screen_height: window.innerHeight,
      timestamp: new Date().toISOString()
    });
  }, [trackEvent]);

  const trackStepViewed = useCallback((step: number, stepName: string) => {
    trackEvent('kiosk_step_viewed', step, { step_name: stepName });
  }, [trackEvent]);

  const trackStepCompleted = useCallback((step: number, stepName: string, data?: Record<string, any>) => {
    trackEvent('kiosk_step_completed', step, { step_name: stepName, ...data });
  }, [trackEvent]);

  const trackFormFieldInteraction = useCallback((fieldName: string, step: number) => {
    trackEvent('kiosk_form_field_interaction', step, { field_name: fieldName });
  }, [trackEvent]);

  const trackCheckInAttempt = useCallback((visitorData: Record<string, any>) => {
    trackEvent('kiosk_checkin_attempt', undefined, {
      visitor_type: visitorData.visitor_type,
      has_email: !!visitorData.email,
      has_phone: !!visitorData.phone,
      has_company: !!visitorData.company,
      has_host: !!visitorData.host_name
    });
  }, [trackEvent]);

  const trackCheckInSuccess = useCallback((visitorId: string, visitorType: string, hasPhoto: boolean) => {
    trackEvent('kiosk_checkin_success', undefined, {
      visitor_id: visitorId,
      visitor_type: visitorType,
      has_photo: hasPhoto,
      duration_ms: Date.now() - sessionStartTime.current
    });
  }, [trackEvent]);

  const trackCheckInFailed = useCallback((error: string, step: number) => {
    trackEvent('kiosk_checkin_failed', step, {
      error_message: error,
      duration_ms: Date.now() - sessionStartTime.current
    });
  }, [trackEvent]);

  const trackError = useCallback((error: Error, context: Record<string, any>) => {
    trackEvent('kiosk_error', undefined, {
      error_message: error.message,
      error_stack: error.stack?.substring(0, 500),
      ...context
    });
  }, [trackEvent]);

  const trackAbandonment = useCallback((step: number, reason?: string) => {
    trackEvent('kiosk_abandoned', step, {
      reason,
      duration_ms: Date.now() - sessionStartTime.current
    });
  }, [trackEvent]);

  const trackPhotoCapture = useCallback((success: boolean, fileSize?: number) => {
    trackEvent('kiosk_photo_captured', undefined, { success, file_size: fileSize });
  }, [trackEvent]);

  const trackQRScan = useCallback((scanType: string, success: boolean) => {
    trackEvent('kiosk_qr_scanned', undefined, { scan_type: scanType, success });
  }, [trackEvent]);

  const trackExpressCheckIn = useCallback((visitorId: string) => {
    trackEvent('kiosk_express_checkin', undefined, {
      visitor_id: visitorId,
      duration_ms: Date.now() - sessionStartTime.current
    });
  }, [trackEvent]);

  return {
    sessionId: sessionId.current,
    trackSessionStart,
    trackStepViewed,
    trackStepCompleted,
    trackFormFieldInteraction,
    trackCheckInAttempt,
    trackCheckInSuccess,
    trackCheckInFailed,
    trackError,
    trackAbandonment,
    trackPhotoCapture,
    trackQRScan,
    trackExpressCheckIn,
    flushEvents
  };
};
