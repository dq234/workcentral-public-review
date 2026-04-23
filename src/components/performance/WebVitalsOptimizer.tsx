
import React, { useEffect } from 'react';

export const WebVitalsOptimizer: React.FC = () => {
  useEffect(() => {
    // Web Vitals monitoring and optimization
    if ('web-vital' in window || 'PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          // Log Core Web Vitals
          if (entry.entryType === 'largest-contentful-paint') {
            console.log('LCP:', entry.startTime);
          }
          
          if (entry.entryType === 'first-input') {
            const fid = (entry as any).processingStart - entry.startTime;
            console.log('FID:', fid);
          }
          
          if (entry.entryType === 'layout-shift' && !(entry as any).hadRecentInput) {
            console.log('CLS:', (entry as any).value);
          }
        }
      });

      try {
        observer.observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift'] });
      } catch (error) {
        console.warn('Performance observer not supported for some metrics');
      }

      return () => observer.disconnect();
    }
  }, []);

  return null;
};
