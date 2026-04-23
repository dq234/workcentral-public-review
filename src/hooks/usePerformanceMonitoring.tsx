import { useCallback, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const usePerformanceMonitoring = () => {
  const performanceObserver = useRef<PerformanceObserver | null>(null);
  const startTimes = useRef<Map<string, number>>(new Map());

  const trackMetric = useCallback(async (
    metricName: string,
    value: number,
    unit: string = 'ms',
    metadata: Record<string, any> = {}
  ) => {
    try {
      // Log to console until database function is available
      console.log(`Performance Metric: ${metricName} = ${value}${unit}`, metadata);
    } catch (error) {
      console.error('Failed to track performance metric:', error);
    }
  }, []);

  const startTimer = useCallback((operationName: string) => {
    startTimes.current.set(operationName, performance.now());
  }, []);

  const endTimer = useCallback(async (operationName: string, metadata: Record<string, any> = {}) => {
    const startTime = startTimes.current.get(operationName);
    if (startTime) {
      const duration = performance.now() - startTime;
      await trackMetric(`operation_${operationName}`, duration, 'ms', metadata);
      startTimes.current.delete(operationName);
      return duration;
    }
    return null;
  }, [trackMetric]);

  const trackPageLoad = useCallback(async () => {
    if (typeof window !== 'undefined' && window.performance) {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      if (navigation) {
        await trackMetric('page_load_time', navigation.loadEventEnd - navigation.fetchStart, 'ms', {
          page: window.location.pathname
        });
      }
    }
  }, [trackMetric]);

  const trackUserInteraction = useCallback(async (interactionType: string, target: string) => {
    await trackMetric(`user_interaction_${interactionType}`, 1, 'count', {
      target,
      timestamp: Date.now()
    });
  }, [trackMetric]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
      performanceObserver.current = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'largest-contentful-paint') {
            trackMetric('lcp', entry.startTime, 'ms', { page: window.location.pathname });
          } else if (entry.entryType === 'first-input') {
            const fidEntry = entry as PerformanceEventTiming;
            trackMetric('fid', fidEntry.processingStart - fidEntry.startTime, 'ms', { 
              page: window.location.pathname 
            });
          }
        }
      });

      try {
        performanceObserver.current.observe({ entryTypes: ['largest-contentful-paint', 'first-input'] });
      } catch (error) {
        console.error('Performance observer setup failed:', error);
      }
    }

    // Track page load on mount
    trackPageLoad();

    return () => {
      if (performanceObserver.current) {
        performanceObserver.current.disconnect();
      }
    };
  }, [trackPageLoad, trackMetric]);

  return {
    trackMetric,
    startTimer,
    endTimer,
    trackPageLoad,
    trackUserInteraction
  };
};