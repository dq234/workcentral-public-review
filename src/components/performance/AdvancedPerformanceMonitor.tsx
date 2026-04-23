
import React, { useEffect, useRef } from 'react';
import { useAnalytics } from '@/components/analytics/AnalyticsProvider';
import performanceMonitor from '@/utils/monitoring/performanceMonitor';

export const AdvancedPerformanceMonitor: React.FC = () => {
  const { trackPerformance } = useAnalytics();
  const metricsRef = useRef<Record<string, number>>({});

  useEffect(() => {
    // Initialize performance monitor
    performanceMonitor.init();

    // Enhanced performance tracking
    const trackAdvancedMetrics = () => {
      // Track JavaScript heap usage
      if ('memory' in performance) {
        const memory = (performance as any).memory;
        trackPerformance('js_heap_used', memory.usedJSHeapSize, 'bytes');
        trackPerformance('js_heap_total', memory.totalJSHeapSize, 'bytes');
        trackPerformance('js_heap_limit', memory.jsHeapSizeLimit, 'bytes');
      }

      // Track navigation timing
      if (performance.timing) {
        const timing = performance.timing;
        const navigationStart = timing.navigationStart;
        
        const metrics = {
          dns_lookup: timing.domainLookupEnd - timing.domainLookupStart,
          tcp_connect: timing.connectEnd - timing.connectStart,
          server_response: timing.responseEnd - timing.responseStart,
          dom_parsing: timing.domInteractive - timing.responseEnd,
          page_load: timing.loadEventEnd - navigationStart,
        };

        Object.entries(metrics).forEach(([name, value]) => {
          if (value > 0) {
            trackPerformance(name, value, 'ms');
          }
        });
      }

      // Track resource loading performance
      const resources = performance.getEntriesByType('resource');
      let totalResourceSize = 0;
      let slowResources = 0;

      resources.forEach((resource: any) => {
        if (resource.transferSize) {
          totalResourceSize += resource.transferSize;
        }
        if (resource.duration > 1000) {
          slowResources++;
        }
      });

      trackPerformance('total_resource_size', totalResourceSize, 'bytes');
      trackPerformance('slow_resources_count', slowResources, 'count');
    };

    // Track frame rate
    const trackFrameRate = () => {
      let frameCount = 0;
      let lastTime = performance.now();

      const countFrames = () => {
        frameCount++;
        const currentTime = performance.now();
        
        if (currentTime - lastTime >= 1000) {
          trackPerformance('fps', frameCount, 'fps');
          frameCount = 0;
          lastTime = currentTime;
        }
        
        requestAnimationFrame(countFrames);
      };

      requestAnimationFrame(countFrames);
    };

    // Track critical rendering path
    const trackCriticalPath = () => {
      if (document.readyState === 'loading') {
        const startTime = performance.now();
        
        document.addEventListener('DOMContentLoaded', () => {
          const domLoadTime = performance.now() - startTime;
          trackPerformance('dom_content_loaded', domLoadTime, 'ms');
        });

        window.addEventListener('load', () => {
          const fullLoadTime = performance.now() - startTime;
          trackPerformance('window_load', fullLoadTime, 'ms');
        });
      }
    };

    // Track bundle size metrics
    const trackBundleMetrics = () => {
      const scripts = document.querySelectorAll('script[src]');
      let totalScriptSize = 0;

      scripts.forEach(script => {
        const src = script.getAttribute('src');
        if (src && src.includes('assets')) {
          // Estimate script size based on typical bundle patterns
          totalScriptSize += 250000; // Rough estimate for main bundle
        }
      });

      if (totalScriptSize > 0) {
        trackPerformance('estimated_bundle_size', totalScriptSize, 'bytes');
      }
    };

    // Run initial tracking
    setTimeout(() => {
      trackAdvancedMetrics();
      trackBundleMetrics();
    }, 2000);

    trackFrameRate();
    trackCriticalPath();

    // Set up periodic monitoring
    const interval = setInterval(() => {
      trackAdvancedMetrics();
      
      // Get and track performance monitor metrics
      const monitorMetrics = performanceMonitor.getMetrics();
      Object.entries(monitorMetrics).forEach(([name, stats]) => {
        trackPerformance(`${name}_avg`, stats.average, 'ms');
        trackPerformance(`${name}_p95`, stats.p95, 'ms');
      });
    }, 30000);

    return () => {
      clearInterval(interval);
      performanceMonitor.clearMetrics();
    };
  }, [trackPerformance]);

  // Track user interaction performance
  useEffect(() => {
    const trackInteractionPerformance = () => {
      let clickStartTime: number;

      const handleInteractionStart = (event: Event) => {
        clickStartTime = performance.now();
      };

      const handleInteractionEnd = (event: Event) => {
        if (clickStartTime) {
          const interactionDuration = performance.now() - clickStartTime;
          const target = event.target as HTMLElement;
          const elementType = target.tagName.toLowerCase();
          
          trackPerformance(`interaction_${elementType}`, interactionDuration, 'ms');
          
          // Track if interaction was slow
          if (interactionDuration > 100) {
            trackPerformance('slow_interaction', interactionDuration, 'ms');
          }
        }
      };

      // Track click performance
      document.addEventListener('mousedown', handleInteractionStart);
      document.addEventListener('mouseup', handleInteractionEnd);
      
      // Track touch performance
      document.addEventListener('touchstart', handleInteractionStart, { passive: true });
      document.addEventListener('touchend', handleInteractionEnd, { passive: true });

      return () => {
        document.removeEventListener('mousedown', handleInteractionStart);
        document.removeEventListener('mouseup', handleInteractionEnd);
        document.removeEventListener('touchstart', handleInteractionStart);
        document.removeEventListener('touchend', handleInteractionEnd);
      };
    };

    const cleanup = trackInteractionPerformance();
    return cleanup;
  }, [trackPerformance]);

  return null;
};
