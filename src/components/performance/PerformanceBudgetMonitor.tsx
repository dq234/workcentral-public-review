
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface PerformanceBudget {
  bundleSize: number; // KB
  loadTime: number; // ms
  cls: number; // Cumulative Layout Shift
  lcp: number; // Largest Contentful Paint ms
  fid: number; // First Input Delay ms
}

const PERFORMANCE_BUDGETS: PerformanceBudget = {
  bundleSize: 500, // 500KB total bundle size
  loadTime: 3000, // 3 seconds load time
  cls: 0.1, // CLS score
  lcp: 2500, // 2.5 seconds LCP
  fid: 100 // 100ms FID
};

export const PerformanceBudgetMonitor: React.FC = () => {
  const [metrics, setMetrics] = useState<Partial<PerformanceBudget>>({});
  const [violations, setViolations] = useState<string[]>([]);

  useEffect(() => {
    const monitorPerformance = () => {
      // Monitor bundle size
      if ('performance' in window && 'getEntriesByType' in performance) {
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        const totalSize = resources.reduce((total, resource) => {
          return total + (resource.transferSize || 0);
        }, 0);
        
        const bundleSizeKB = totalSize / 1024;
        setMetrics(prev => ({ ...prev, bundleSize: bundleSizeKB }));
        
        if (bundleSizeKB > PERFORMANCE_BUDGETS.bundleSize) {
          setViolations(prev => [...prev, `Bundle size exceeded: ${bundleSizeKB.toFixed(0)}KB > ${PERFORMANCE_BUDGETS.bundleSize}KB`]);
        }
      }

      // Monitor Core Web Vitals
      if ('PerformanceObserver' in window) {
        // Largest Contentful Paint
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          const lcp = lastEntry.startTime;
          
          setMetrics(prev => ({ ...prev, lcp }));
          
          if (lcp > PERFORMANCE_BUDGETS.lcp) {
            setViolations(prev => [...prev, `LCP exceeded: ${lcp.toFixed(0)}ms > ${PERFORMANCE_BUDGETS.lcp}ms`]);
          }
        }).observe({ entryTypes: ['largest-contentful-paint'] });

        // First Input Delay
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const fid = (entry as any).processingStart - entry.startTime;
            setMetrics(prev => ({ ...prev, fid }));
            
            if (fid > PERFORMANCE_BUDGETS.fid) {
              setViolations(prev => [...prev, `FID exceeded: ${fid.toFixed(0)}ms > ${PERFORMANCE_BUDGETS.fid}ms`]);
            }
          }
        }).observe({ entryTypes: ['first-input'] });

        // Cumulative Layout Shift
        let clsValue = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const clsEntry = entry as any;
            if (!clsEntry.hadRecentInput) {
              clsValue += clsEntry.value;
            }
          }
          
          setMetrics(prev => ({ ...prev, cls: clsValue }));
          
          if (clsValue > PERFORMANCE_BUDGETS.cls) {
            setViolations(prev => [...prev, `CLS exceeded: ${clsValue.toFixed(3)} > ${PERFORMANCE_BUDGETS.cls}`]);
          }
        }).observe({ entryTypes: ['layout-shift'] });
      }

      // Monitor page load time
      window.addEventListener('load', () => {
        const loadTime = performance.now();
        setMetrics(prev => ({ ...prev, loadTime }));
        
        if (loadTime > PERFORMANCE_BUDGETS.loadTime) {
          setViolations(prev => [...prev, `Load time exceeded: ${loadTime.toFixed(0)}ms > ${PERFORMANCE_BUDGETS.loadTime}ms`]);
        }
      });
    };

    monitorPerformance();
  }, []);

  useEffect(() => {
    if (violations.length > 0 && process.env.NODE_ENV === 'development') {
      violations.forEach(violation => {
        toast.warning('Performance Budget Violation', {
          description: violation,
          duration: 5000
        });
      });
    }
  }, [violations]);

  // Only show in development
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white shadow-lg rounded-lg p-4 text-sm max-w-xs z-50">
      <h3 className="font-semibold mb-2">Performance Metrics</h3>
      <div className="space-y-1">
        {metrics.bundleSize && (
          <div className={metrics.bundleSize > PERFORMANCE_BUDGETS.bundleSize ? 'text-red-600' : 'text-green-600'}>
            Bundle: {metrics.bundleSize.toFixed(0)}KB
          </div>
        )}
        {metrics.loadTime && (
          <div className={metrics.loadTime > PERFORMANCE_BUDGETS.loadTime ? 'text-red-600' : 'text-green-600'}>
            Load: {metrics.loadTime.toFixed(0)}ms
          </div>
        )}
        {metrics.lcp && (
          <div className={metrics.lcp > PERFORMANCE_BUDGETS.lcp ? 'text-red-600' : 'text-green-600'}>
            LCP: {metrics.lcp.toFixed(0)}ms
          </div>
        )}
        {metrics.fid && (
          <div className={metrics.fid > PERFORMANCE_BUDGETS.fid ? 'text-red-600' : 'text-green-600'}>
            FID: {metrics.fid.toFixed(0)}ms
          </div>
        )}
        {metrics.cls && (
          <div className={metrics.cls > PERFORMANCE_BUDGETS.cls ? 'text-red-600' : 'text-green-600'}>
            CLS: {metrics.cls.toFixed(3)}
          </div>
        )}
      </div>
    </div>
  );
};
