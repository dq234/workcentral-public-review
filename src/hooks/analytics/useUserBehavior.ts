
import { useState, useCallback } from 'react';
import { UserBehaviorMetrics } from './types';

export const useUserBehavior = () => {
  const [userBehavior, setUserBehavior] = useState<UserBehaviorMetrics>({
    pageViews: 0,
    interactions: 0,
    sessionDuration: 0,
    scrollDepth: 0,
    bounceRate: 0,
    clickThroughRate: 0,
  });

  const trackEngagement = useCallback((action: string, value?: number) => {
    setUserBehavior(prev => ({
      ...prev,
      interactions: prev.interactions + 1,
      pageViews: action === 'page_view' ? prev.pageViews + 1 : prev.pageViews,
      scrollDepth: action === 'scroll' && value ? Math.max(prev.scrollDepth, value) : prev.scrollDepth,
    }));
  }, []);

  const updateSessionDuration = useCallback((duration: number) => {
    setUserBehavior(prev => ({
      ...prev,
      sessionDuration: duration,
    }));
  }, []);

  return {
    userBehavior,
    trackEngagement,
    updateSessionDuration,
  };
};
