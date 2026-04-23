
import { supabase } from '@/integrations/supabase/client';
import { analyticsTracker, EventType } from '../analytics/analyticsTracker';

interface PerformanceConfig {
  enableTracking: boolean;
  trackingInterval: number;
  maxBatchSize: number;
}

class PerformanceManager {
  private config: PerformanceConfig;
  private sessionId: string | null = null;
  private userId: string | null = null;

  constructor(config: Partial<PerformanceConfig> = {}) {
    this.config = {
      enableTracking: true,
      trackingInterval: 30000,
      maxBatchSize: 50,
      ...config
    };
  }

  setSessionId(sessionId: string) {
    this.sessionId = sessionId;
    analyticsTracker.setSessionId(sessionId);
  }

  setUserId(userId: string) {
    this.userId = userId;
    analyticsTracker.setUserId(userId);
  }

  trackPageView(page: string, referrer?: string) {
    analyticsTracker.trackPageView(page, referrer);
  }

  trackUserAction(action: string, data?: Record<string, any>) {
    analyticsTracker.track(EventType.USER_ACTION, {
      action,
      ...data,
      sessionId: this.sessionId,
      userId: this.userId
    });
  }

  trackPagePerformance(page: string) {
    if (!this.config.enableTracking) return;
    
    analyticsTracker.trackPageView(page);
  }

  trackError(error: Error, context?: Record<string, any>) {
    analyticsTracker.track(EventType.ERROR, {
      message: error.message,
      stack: error.stack,
      context,
      sessionId: this.sessionId,
      userId: this.userId
    });
  }

  trackApiCall(endpoint: string, method: string, duration: number, status: number) {
    analyticsTracker.trackApiCall(endpoint, method, duration, status);
  }

  measurePerformance(name: string, fn: () => Promise<any>) {
    const start = performance.now();
    return fn().finally(() => {
      const duration = performance.now() - start;
      analyticsTracker.track(EventType.PERFORMANCE_METRIC, {
        name,
        duration,
        sessionId: this.sessionId,
        userId: this.userId
      });
    });
  }
}

// Enhanced analytics with performance tracking
export const performanceManager = new PerformanceManager();

// API call wrapper with performance tracking
export const trackApiCall = async (
  endpoint: string,
  method: string,
  apiCall: () => Promise<any>
) => {
  const start = performance.now();
  
  try {
    const result = await apiCall();
    const duration = performance.now() - start;
    
    analyticsTracker.trackApiCall(endpoint, method, duration, 200);
    return result;
  } catch (error) {
    const duration = performance.now() - start;
    analyticsTracker.trackApiCall(endpoint, method, duration, 500);
    throw error;
  }
};

// Performance monitoring utilities
export const initPerformanceSystems = (sessionId?: string, userId?: string) => {
  if (sessionId) {
    performanceManager.setSessionId(sessionId);
  }
  
  if (userId) {
    performanceManager.setUserId(userId);
  }

  // Track initial page load performance
  if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      if (navigation) {
        analyticsTracker.track(EventType.PERFORMANCE_METRIC, {
          metric: 'page_load_time',
          value: navigation.loadEventEnd - navigation.loadEventStart,
          url: window.location.href,
          sessionId
        });
      }
    });

    // Track Core Web Vitals if available
    if ('PerformanceObserver' in window) {
      try {
        // Largest Contentful Paint
        new PerformanceObserver((entryList) => {
          const entries = entryList.getEntries();
          const lastEntry = entries[entries.length - 1];
          
          analyticsTracker.track(EventType.PERFORMANCE_METRIC, {
            metric: 'largest_contentful_paint',
            value: lastEntry.startTime,
            sessionId
          });
        }).observe({ entryTypes: ['largest-contentful-paint'] });

        // First Input Delay
        new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntries()) {
            const fidEntry = entry as any;
            analyticsTracker.track(EventType.PERFORMANCE_METRIC, {
              metric: 'first_input_delay',
              value: fidEntry.processingStart - fidEntry.startTime,
              sessionId
            });
          }
        }).observe({ entryTypes: ['first-input'] });

        // Cumulative Layout Shift
        let clsValue = 0;
        new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntries()) {
            const clsEntry = entry as any;
            if (!clsEntry.hadRecentInput) {
              clsValue += clsEntry.value;
            }
          }
          
          analyticsTracker.track(EventType.PERFORMANCE_METRIC, {
            metric: 'cumulative_layout_shift',
            value: clsValue,
            sessionId
          });
        }).observe({ entryTypes: ['layout-shift'] });
      } catch (error) {
        console.warn('Performance Observer not fully supported:', error);
      }
    }
  }

  return {
    performanceManager,
    trackApiCall,
    trackError: performanceManager.trackError.bind(performanceManager),
    trackUserAction: performanceManager.trackUserAction.bind(performanceManager)
  };
};

export default performanceManager;
