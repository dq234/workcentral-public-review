
import React, { createContext, useContext, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { gtmTracker } from '@/utils/analytics/gtmTracker';
import { useAuth } from '@/hooks/useAuth';

interface GTMContextType {
  trackEvent: (eventName: string, parameters?: Record<string, any>) => void;
  trackBusinessEvent: (eventType: string, data?: Record<string, any>) => void;
  trackServiceView: (serviceData: any) => void;
  trackCTAClick: (ctaText: string, ctaLocation: string, destination?: string) => void;
  trackFormStart: (formName: string, formType?: string) => void;
  trackFormSubmit: (formName: string, formType?: string, success?: boolean) => void;
  trackDownload: (fileName: string, fileType: string) => void;
  trackSearch: (searchTerm: string, resultsCount?: number) => void;
}

const GTMContext = createContext<GTMContextType | undefined>(undefined);

export const useGTM = () => {
  const context = useContext(GTMContext);
  if (!context) {
    throw new Error('useGTM must be used within a GTMProvider');
  }
  return context;
};

interface GTMProviderProps {
  children: React.ReactNode;
}

export const GTMProvider: React.FC<GTMProviderProps> = ({ children }) => {
  const location = useLocation();
  const { user } = useAuth();

  // Track page views automatically
  useEffect(() => {
    gtmTracker.trackPageView(location.pathname, document.title);
  }, [location.pathname]);

  // Set user properties when user changes
  useEffect(() => {
    if (user) {
      gtmTracker.setUserProperties({
        user_id: user.id,
        user_type: 'authenticated',
        registration_date: user.created_at,
        last_login: new Date().toISOString()
      });
    } else {
      gtmTracker.setUserProperties({
        user_type: 'anonymous'
      });
    }
  }, [user]);

  // Enhanced scroll tracking
  useEffect(() => {
    let maxScrollDepth = 0;
    let scrollTimer: number;

    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollDepth = Math.round((scrollTop / documentHeight) * 100);

      if (scrollDepth > maxScrollDepth) {
        maxScrollDepth = scrollDepth;
        
        clearTimeout(scrollTimer);
        scrollTimer = window.setTimeout(() => {
          gtmTracker.trackScrollDepth(maxScrollDepth);
        }, 500);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimer);
    };
  }, [location.pathname]);

  const value: GTMContextType = {
    trackEvent: gtmTracker.trackEvent.bind(gtmTracker),
    trackBusinessEvent: gtmTracker.trackBusinessEvent.bind(gtmTracker),
    trackServiceView: gtmTracker.trackServiceView.bind(gtmTracker),
    trackCTAClick: gtmTracker.trackCTAClick.bind(gtmTracker),
    trackFormStart: gtmTracker.trackFormStart.bind(gtmTracker),
    trackFormSubmit: gtmTracker.trackFormSubmit.bind(gtmTracker),
    trackDownload: gtmTracker.trackDownload.bind(gtmTracker),
    trackSearch: gtmTracker.trackSearch.bind(gtmTracker),
  };

  return (
    <GTMContext.Provider value={value}>
      {children}
    </GTMContext.Provider>
  );
};
