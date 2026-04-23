
import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAnalytics } from './AnalyticsProvider';
import { EventType } from '@/utils/analytics/analyticsTracker';

const EnhancedVisitorTracker: React.FC = () => {
  const location = useLocation();
  const { trackEvent } = useAnalytics();

  useEffect(() => {
    // Track detailed page view with additional context
    const trackDetailedPageView = async () => {
      const pageData = {
        path: location.pathname,
        search: location.search,
        hash: location.hash,
        referrer: document.referrer,
        userAgent: navigator.userAgent,
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight,
        },
        timestamp: new Date().toISOString(),
      };

      await trackEvent(EventType.PAGE_VIEW, pageData);
    };

    trackDetailedPageView();
  }, [location, trackEvent]);

  // Track scroll depth
  useEffect(() => {
    let maxScrollDepth = 0;
    let scrollTimer: number;

    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollDepth = Math.round((scrollTop / documentHeight) * 100);

      if (scrollDepth > maxScrollDepth) {
        maxScrollDepth = scrollDepth;
      }

      // Debounce scroll tracking
      clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        if (maxScrollDepth > 0 && maxScrollDepth % 25 === 0) {
          trackEvent(EventType.PERFORMANCE_METRIC, {
            metric: 'scroll_depth',
            value: maxScrollDepth,
            unit: 'percent',
            page: location.pathname,
          });
        }
      }, 500);
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimer);
    };
  }, [location.pathname, trackEvent]);

  // Track time on page
  useEffect(() => {
    const startTime = Date.now();

    return () => {
      const timeOnPage = Date.now() - startTime;
      if (timeOnPage > 5000) { // Only track if more than 5 seconds
        trackEvent(EventType.PERFORMANCE_METRIC, {
          metric: 'time_on_page',
          value: timeOnPage,
          unit: 'ms',
          page: location.pathname,
        });
      }
    };
  }, [location.pathname, trackEvent]);

  return null;
};

export default EnhancedVisitorTracker;
