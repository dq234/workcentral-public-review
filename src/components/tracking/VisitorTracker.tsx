
import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useVisitorTracking } from '@/hooks/useVisitorTracking';

const VisitorTracker: React.FC = () => {
  const location = useLocation();
  const { trackPageView, updateCurrentPage, isLoading, error } = useVisitorTracking();

  useEffect(() => {
    if (!isLoading && !error) {
      // Track page view whenever the route changes
      trackPageView(location.pathname, document.title);
      updateCurrentPage(location.pathname);
    }
  }, [location.pathname, trackPageView, updateCurrentPage, isLoading, error]);

  return null; // This component doesn't render anything
};

export default VisitorTracker;
