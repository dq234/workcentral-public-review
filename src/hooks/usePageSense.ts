/**
 * PageSense Analytics Hook
 * SPA-safe lazy loading with consent support
 */

import { useEffect, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ENGAGEMENT_CONFIG } from '@/config/engagement';

interface PageSenseState {
  isLoaded: boolean;
  hasConsent: boolean;
}

declare global {
  interface Window {
    pagesense?: {
      trackPageView?: (url: string) => void;
      trackEvent?: (name: string, data?: Record<string, unknown>) => void;
    };
  }
}

const CONSENT_KEY = 'wc_analytics_consent';

// Check if user has given consent
const getConsent = (): boolean => {
  try {
    return localStorage.getItem(CONSENT_KEY) === 'true';
  } catch {
    return false;
  }
};

// Set consent
const setConsentStorage = (value: boolean): void => {
  try {
    localStorage.setItem(CONSENT_KEY, value.toString());
  } catch {
    // Ignore storage errors
  }
};

export const usePageSense = () => {
  const location = useLocation();
  const stateRef = useRef<PageSenseState>({
    isLoaded: false,
    hasConsent: getConsent(),
  });
  const scriptLoadedRef = useRef(false);
  
  /**
   * Load PageSense script
   */
  const loadPageSense = useCallback(() => {
    if (!ENGAGEMENT_CONFIG.pagesense.enabled) {
      if (import.meta.env.DEV) {
        console.log('[PageSense] Disabled via config');
      }
      return;
    }
    
    if (!ENGAGEMENT_CONFIG.pagesense.scriptSrc) {
      if (import.meta.env.DEV) {
        console.log('[PageSense] No script source configured');
      }
      return;
    }
    
    if (scriptLoadedRef.current) {
      return;
    }
    
    if (!stateRef.current.hasConsent) {
      if (import.meta.env.DEV) {
        console.log('[PageSense] Waiting for consent');
      }
      return;
    }
    
    try {
      const script = document.createElement('script');
      script.type = 'text/javascript';
      script.async = true;
      script.defer = true;
      script.src = ENGAGEMENT_CONFIG.pagesense.scriptSrc;
      
      script.onload = () => {
        scriptLoadedRef.current = true;
        stateRef.current.isLoaded = true;
        
        if (import.meta.env.DEV) {
          console.log('[PageSense] Script loaded');
        }
      };
      
      script.onerror = () => {
        console.error('[PageSense] Failed to load script');
      };
      
      document.head.appendChild(script);
    } catch (error) {
      console.error('[PageSense] Error loading script:', error);
    }
  }, []);
  
  /**
   * Track page view (SPA navigation)
   */
  const trackPageView = useCallback((url: string) => {
    if (!scriptLoadedRef.current || !window.pagesense?.trackPageView) {
      return;
    }
    
    try {
      window.pagesense.trackPageView(url);
      
      if (import.meta.env.DEV) {
        console.log('[PageSense] Tracked page view:', url);
      }
    } catch (error) {
      console.error('[PageSense] Error tracking page view:', error);
    }
  }, []);
  
  /**
   * Track custom event
   */
  const trackEvent = useCallback((name: string, data?: Record<string, unknown>) => {
    if (!scriptLoadedRef.current || !window.pagesense?.trackEvent) {
      return;
    }
    
    try {
      window.pagesense.trackEvent(name, data);
      
      if (import.meta.env.DEV) {
        console.log('[PageSense] Tracked event:', name, data);
      }
    } catch (error) {
      console.error('[PageSense] Error tracking event:', error);
    }
  }, []);
  
  /**
   * Grant analytics consent
   */
  const grantConsent = useCallback(() => {
    setConsentStorage(true);
    stateRef.current.hasConsent = true;
    loadPageSense();
  }, [loadPageSense]);
  
  /**
   * Revoke analytics consent
   */
  const revokeConsent = useCallback(() => {
    setConsentStorage(false);
    stateRef.current.hasConsent = false;
    
    // Remove script if loaded
    const script = document.querySelector('script[src*="pagesense"]');
    if (script) {
      script.remove();
    }
    scriptLoadedRef.current = false;
    stateRef.current.isLoaded = false;
  }, []);
  
  // Load on mount if consent exists
  useEffect(() => {
    if (stateRef.current.hasConsent) {
      loadPageSense();
    }
  }, [loadPageSense]);
  
  // Track SPA navigation
  useEffect(() => {
    if (scriptLoadedRef.current) {
      trackPageView(location.pathname + location.search);
    }
  }, [location.pathname, location.search, trackPageView]);
  
  return {
    isLoaded: stateRef.current.isLoaded,
    hasConsent: stateRef.current.hasConsent,
    isEnabled: ENGAGEMENT_CONFIG.pagesense.enabled,
    trackPageView,
    trackEvent,
    grantConsent,
    revokeConsent,
  };
};

export default usePageSense;
