
import { useEffect } from 'react';

interface WebVitalsMetric {
  name: 'CLS' | 'FCP' | 'FID' | 'LCP' | 'TTFB';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  id: string;
}

type WebVitalsCallback = (metric: WebVitalsMetric) => void;

export const useWebVitals = (callback: WebVitalsCallback) => {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Dynamic import of web-vitals (if available)
    const loadWebVitals = async () => {
      try {
        // Fallback implementation using PerformanceObserver
        if ('PerformanceObserver' in window) {
          // Largest Contentful Paint
          const lcpObserver = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              const value = entry.startTime;
              const rating = value <= 2500 ? 'good' : value <= 4000 ? 'needs-improvement' : 'poor';
              callback({
                name: 'LCP',
                value,
                rating,
                delta: value,
                id: 'lcp-' + Date.now()
              });
            }
          });

          // First Input Delay
          const fidObserver = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              const value = (entry as any).processingStart - entry.startTime;
              const rating = value <= 100 ? 'good' : value <= 300 ? 'needs-improvement' : 'poor';
              callback({
                name: 'FID',
                value,
                rating,
                delta: value,
                id: 'fid-' + Date.now()
              });
            }
          });

          // Cumulative Layout Shift
          const clsObserver = new PerformanceObserver((list) => {
            let clsValue = 0;
            for (const entry of list.getEntries()) {
              if (!(entry as any).hadRecentInput) {
                clsValue += (entry as any).value;
              }
            }
            const rating = clsValue <= 0.1 ? 'good' : clsValue <= 0.25 ? 'needs-improvement' : 'poor';
            callback({
              name: 'CLS',
              value: clsValue,
              rating,
              delta: clsValue,
              id: 'cls-' + Date.now()
            });
          });

          // First Contentful Paint
          const fcpObserver = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              const value = entry.startTime;
              const rating = value <= 1800 ? 'good' : value <= 3000 ? 'needs-improvement' : 'poor';
              callback({
                name: 'FCP',
                value,
                rating,
                delta: value,
                id: 'fcp-' + Date.now()
              });
            }
          });

          // Time to First Byte
          const ttfbObserver = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              const value = (entry as any).responseStart - entry.startTime;
              const rating = value <= 800 ? 'good' : value <= 1800 ? 'needs-improvement' : 'poor';
              callback({
                name: 'TTFB',
                value,
                rating,
                delta: value,
                id: 'ttfb-' + Date.now()
              });
            }
          });

          try {
            lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
            fidObserver.observe({ entryTypes: ['first-input'] });
            clsObserver.observe({ entryTypes: ['layout-shift'] });
            fcpObserver.observe({ entryTypes: ['paint'] });
            ttfbObserver.observe({ entryTypes: ['navigation'] });
          } catch (error) {
            console.warn('Some performance metrics not supported:', error);
          }

          return () => {
            lcpObserver.disconnect();
            fidObserver.disconnect();
            clsObserver.disconnect();
            fcpObserver.disconnect();
            ttfbObserver.disconnect();
          };
        }
      } catch (error) {
        console.warn('Web Vitals not available:', error);
      }
    };

    const cleanup = loadWebVitals();
    return () => {
      if (cleanup instanceof Promise) {
        cleanup.then(fn => fn && fn());
      }
    };
  }, [callback]);
};
