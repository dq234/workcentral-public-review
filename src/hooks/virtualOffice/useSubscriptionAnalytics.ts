import { useEffect, useCallback } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';

interface UTMParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  referrer?: string;
}

interface TrackingEvent {
  event: string;
  properties?: Record<string, any>;
  utm?: UTMParams;
  timestamp?: string;
}

const STORAGE_KEY = 'vo_tracking_data';

/**
 * Hook for tracking Virtual Office subscription funnel analytics
 * Captures UTM parameters and tracks conversion events
 */
export const useSubscriptionAnalytics = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();

  // Capture UTM params on page load
  useEffect(() => {
    const utmParams: UTMParams = {
      utm_source: searchParams.get('utm_source') || undefined,
      utm_medium: searchParams.get('utm_medium') || undefined,
      utm_campaign: searchParams.get('utm_campaign') || undefined,
      utm_content: searchParams.get('utm_content') || undefined,
      utm_term: searchParams.get('utm_term') || undefined,
      referrer: document.referrer || undefined
    };

    // Only store if we have UTM data
    const hasUTM = Object.values(utmParams).some(v => v !== undefined);
    if (hasUTM) {
      const existing = getStoredTrackingData();
      // Don't overwrite if we already have UTM data (first touch attribution)
      if (!existing.utm) {
        storeTrackingData({ ...existing, utm: utmParams, firstTouch: new Date().toISOString() });
      }
      // Update last touch
      storeTrackingData({ ...getStoredTrackingData(), lastTouch: new Date().toISOString() });
    }
  }, [searchParams]);

  // Track page view
  useEffect(() => {
    trackEvent('page_view', { path: location.pathname });
  }, [location.pathname]);

  const trackEvent = useCallback((event: string, properties?: Record<string, any>) => {
    const trackingData = getStoredTrackingData();
    const eventData: TrackingEvent = {
      event,
      properties: {
        ...properties,
        path: location.pathname
      },
      utm: trackingData.utm,
      timestamp: new Date().toISOString()
    };

    // Log for development
    if (import.meta.env.DEV) {
      console.log('[Analytics]', eventData);
    }

    // Store events locally for now (could be sent to analytics service)
    const events = trackingData.events || [];
    events.push(eventData);
    storeTrackingData({ ...trackingData, events: events.slice(-50) }); // Keep last 50 events

    // Could integrate with external analytics here:
    // - Google Analytics 4
    // - Mixpanel
    // - Amplitude
    // - PostHog
    
    return eventData;
  }, [location.pathname]);

  const trackFunnelStep = useCallback((step: number, stepName: string, additionalData?: Record<string, any>) => {
    return trackEvent('funnel_step', {
      step,
      stepName,
      funnel: 'virtual_office_subscription',
      ...additionalData
    });
  }, [trackEvent]);

  const trackPlanSelected = useCallback((planId: string, planName: string, billingCycle: string, price: number) => {
    return trackEvent('plan_selected', {
      planId,
      planName,
      billingCycle,
      price,
      currency: 'NGN'
    });
  }, [trackEvent]);

  const trackAddOnToggled = useCallback((addOnId: string, addOnName: string, added: boolean) => {
    return trackEvent('addon_toggled', {
      addOnId,
      addOnName,
      action: added ? 'added' : 'removed'
    });
  }, [trackEvent]);

  const trackPaymentInitiated = useCallback((gateway: string, amount: number, subscriptionId?: string) => {
    return trackEvent('payment_initiated', {
      gateway,
      amount,
      currency: 'NGN',
      subscriptionId
    });
  }, [trackEvent]);

  const trackConversion = useCallback((subscriptionId: string, planName: string, amount: number) => {
    const trackingData = getStoredTrackingData();
    const conversionData = {
      subscriptionId,
      planName,
      amount,
      currency: 'NGN',
      firstTouch: trackingData.firstTouch,
      lastTouch: trackingData.lastTouch,
      touchpoints: trackingData.events?.length || 0,
      utm: trackingData.utm
    };

    trackEvent('conversion', conversionData);

    // Clear tracking data after successful conversion
    clearTrackingData();

    return conversionData;
  }, [trackEvent]);

  const getAttribution = useCallback(() => {
    const trackingData = getStoredTrackingData();
    return {
      utm: trackingData.utm,
      firstTouch: trackingData.firstTouch,
      lastTouch: trackingData.lastTouch,
      touchpoints: trackingData.events?.length || 0
    };
  }, []);

  return {
    trackEvent,
    trackFunnelStep,
    trackPlanSelected,
    trackAddOnToggled,
    trackPaymentInitiated,
    trackConversion,
    getAttribution
  };
};

// Storage helpers
function getStoredTrackingData(): {
  utm?: UTMParams;
  events?: TrackingEvent[];
  firstTouch?: string;
  lastTouch?: string;
} {
  try {
    const data = sessionStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

function storeTrackingData(data: any) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage full or unavailable
  }
}

function clearTrackingData() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export default useSubscriptionAnalytics;
