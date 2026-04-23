
import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useZohoSalesIQ } from '@/hooks/useZohoSalesIQ';

const ZohoSalesIQTracker: React.FC = () => {
  const location = useLocation();
  const { trackEvent, updateVisitorInfo } = useZohoSalesIQ();

  useEffect(() => {
    // Track page views - much more conservative approach
    const trackPageView = () => {
      // Basic safety check for window
      if (typeof window === 'undefined') {
        console.log('ZohoSalesIQTracker: Window not available (SSR)');
        return;
      }

      // Check if Zoho is even loaded before attempting
      if (!window.$zoho || !window.$zoho.salesiq) {
        console.log('ZohoSalesIQTracker: Zoho SalesIQ not loaded yet');
        return;
      }

      trackEvent('page_view', {
        path: location.pathname,
        search: location.search || '',
        timestamp: new Date().toISOString(),
      });
    };

    // Much longer delay with single attempt - don't retry multiple times
    const timer = setTimeout(() => {
      trackPageView();
    }, 15000); // Wait 15 seconds for Zoho to be ready
    
    return () => clearTimeout(timer);
  }, [location, trackEvent]);

  useEffect(() => {
    // Update visitor information - much more conservative approach
    const updateInfo = () => {
      // Basic safety check for window
      if (typeof window === 'undefined') {
        console.log('ZohoSalesIQTracker: Window not available (SSR)');
        return;
      }

      // Check if Zoho is even loaded before attempting
      if (!window.$zoho || !window.$zoho.salesiq) {
        console.log('ZohoSalesIQTracker: Zoho SalesIQ not loaded for visitor info');
        return;
      }

      updateVisitorInfo({
        current_page: location.pathname,
        last_visit: new Date().toISOString(),
      });
    };

    // Much longer delay with single attempt
    const timer = setTimeout(() => {
      updateInfo();
    }, 20000); // Wait 20 seconds for Zoho to be fully ready
    
    return () => clearTimeout(timer);
  }, [location, updateVisitorInfo]);

  return null;
};

export default ZohoSalesIQTracker;
