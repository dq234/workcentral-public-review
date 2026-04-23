import { gtmTracker } from './gtmTracker';
import { supabase } from '@/integrations/supabase/client';

export enum EventType {
  PAGE_VIEW = 'page_view',
  USER_ACTION = 'user_action',
  PERFORMANCE_METRIC = 'performance_metric',
  SERVICE_VIEW = 'service_view',
  BOOKING_STARTED = 'booking_started',
  ERROR = 'error',
}

class AnalyticsTracker {
  private events: any[] = [];
  private userId?: string;
  private sessionId?: string;

  setUserId(userId: string) {
    this.userId = userId;
    // Also set in GTM
    gtmTracker.setUserProperties({ user_id: userId });
  }

  setSessionId(sessionId: string) {
    this.sessionId = sessionId;
    // Also set in GTM
    gtmTracker.setUserProperties({ session_id: sessionId });
  }

  track(eventType: EventType | string, data: Record<string, any>) {
    const event = {
      eventType,
      data,
      userId: this.userId,
      sessionId: this.sessionId,
      timestamp: new Date().toISOString(),
    };
    
    this.events.push(event);
    console.log('Analytics Event:', event);

    // Also send to GTM
    gtmTracker.trackEvent(eventType, {
      ...data,
      user_id: this.userId,
      session_id: this.sessionId
    });
  }

  async trackEvent(eventType: EventType | string, data?: Record<string, any>) {
    this.track(eventType, data || {});
  }

  trackPageView(page: string, referrer?: string) {
    this.track(EventType.PAGE_VIEW, { page, referrer });
    // GTM handles page views automatically in GTMProvider
  }

  trackApiCall(endpoint: string, method: string, duration: number, status: number) {
    const eventData = {
      type: 'api_call',
      endpoint,
      method,
      duration,
      status,
    };
    
    this.track(EventType.PERFORMANCE_METRIC, eventData);
    
    // Send API performance to GTM
    gtmTracker.trackEvent('api_performance', {
      category: 'performance',
      action: 'api_call',
      label: `${method} ${endpoint}`,
      value: duration,
      ...eventData
    });
  }

  async flushEvents() {
    if (this.events.length === 0) {
      return;
    }

    try {
      // Store events in Supabase using the correct schema
      const eventsToStore = this.events.map(event => ({
        event_type: event.eventType,
        event_data: {
          ...event.data,
          userId: event.userId,
          sessionId: event.sessionId,
          timestamp: event.timestamp
        }
      }));

      const { error } = await supabase
        .from('analytics_events')
        .insert(eventsToStore);

      if (error) {
        console.error('[Analytics] Error flushing events:', error);
        // Don't throw error to avoid breaking the app
        return;
      }

      console.log('[Analytics] Successfully flushed', this.events.length, 'events');
      this.events = [];
    } catch (error) {
      console.error('[Analytics] Error flushing events:', error);
      // Keep events in memory for retry
    }
  }
}

export const analyticsTracker = new AnalyticsTracker();
