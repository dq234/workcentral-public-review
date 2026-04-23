
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { analyticsTracker, EventType } from '@/utils/analytics/analyticsTracker';
import { gtmTracker } from '@/utils/analytics/gtmTracker';
import { dataLayerEnhancer } from '@/utils/analytics/dataLayerEnhancer';
import { useAuth } from '@/hooks/useAuth';

interface AnalyticsContextType {
  trackEvent: (eventType: EventType | string, eventData?: Record<string, any>) => Promise<void>;
  trackPageView: (page: string, referrer?: string) => void;
  trackUserAction: (action: string, context?: Record<string, any>) => void;
  trackPerformance: (metric: string, value: number, unit?: string) => void;
  setUserId: (userId: string) => void;
  // GTM-specific methods
  trackBusinessEvent: (eventType: string, data?: Record<string, any>) => void;
  trackServiceView: (serviceData: any) => void;
  trackCTAClick: (ctaText: string, ctaLocation: string, destination?: string) => void;
}

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(undefined);

export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics must be used within an AnalyticsProvider');
  }
  return context;
};

interface AnalyticsProviderProps {
  children: React.ReactNode;
}

export const AnalyticsProvider: React.FC<AnalyticsProviderProps> = ({ children }) => {
  const location = useLocation();
  const { user } = useAuth();
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random()}`);

  useEffect(() => {
    // Initialize analytics with user and session
    if (user?.id) {
      analyticsTracker.setUserId(user.id);
      gtmTracker.setUserProperties({
        user_id: user.id,
        user_type: 'authenticated'
      });
    }
    analyticsTracker.setSessionId(sessionId);
    gtmTracker.setUserProperties({ session_id: sessionId });

    // Initialize enhanced data layer tracking
    dataLayerEnhancer.initialize();
  }, [user, sessionId]);

  useEffect(() => {
    // Track page views automatically
    const pageTitle = document.title;
    const referrer = document.referrer;
    
    analyticsTracker.trackPageView(location.pathname, referrer);
    gtmTracker.trackPageView(location.pathname, pageTitle);
    
    // Track page metadata
    analyticsTracker.track(EventType.PAGE_VIEW, {
      page: location.pathname,
      title: pageTitle,
      referrer,
      timestamp: new Date().toISOString(),
      sessionId,
    });
  }, [location.pathname, sessionId]);

  const trackEvent = async (eventType: EventType | string, eventData?: Record<string, any>) => {
    await analyticsTracker.trackEvent(eventType, eventData);
    gtmTracker.trackEvent(eventType, eventData || {});
  };

  const trackPageView = (page: string, referrer?: string) => {
    analyticsTracker.trackPageView(page, referrer);
    gtmTracker.trackPageView(page, document.title);
  };

  const trackUserAction = (action: string, context?: Record<string, any>) => {
    const eventData = {
      action,
      ...context,
      timestamp: new Date().toISOString(),
    };
    
    analyticsTracker.track(EventType.USER_ACTION, eventData);
    gtmTracker.trackEvent('user_action', eventData);
  };

  const trackPerformance = (metric: string, value: number, unit: string = 'ms') => {
    const eventData = {
      metric,
      value,
      unit,
      timestamp: new Date().toISOString(),
    };
    
    analyticsTracker.track(EventType.PERFORMANCE_METRIC, eventData);
    gtmTracker.trackEvent('performance_metric', eventData);
  };

  const setUserId = (userId: string) => {
    analyticsTracker.setUserId(userId);
    gtmTracker.setUserProperties({ user_id: userId });
  };

  const trackBusinessEvent = (eventType: string, data?: Record<string, any>) => {
    gtmTracker.trackBusinessEvent(eventType, data);
    analyticsTracker.track(eventType, data || {});
  };

  const trackServiceView = (serviceData: any) => {
    gtmTracker.trackServiceView(serviceData);
    analyticsTracker.track(EventType.SERVICE_VIEW, serviceData);
  };

  const trackCTAClick = (ctaText: string, ctaLocation: string, destination?: string) => {
    gtmTracker.trackCTAClick(ctaText, ctaLocation, destination);
    analyticsTracker.track('cta_click', { ctaText, ctaLocation, destination });
  };

  const value: AnalyticsContextType = {
    trackEvent,
    trackPageView,
    trackUserAction,
    trackPerformance,
    setUserId,
    trackBusinessEvent,
    trackServiceView,
    trackCTAClick,
  };

  return (
    <AnalyticsContext.Provider value={value}>
      {children}
    </AnalyticsContext.Provider>
  );
};
