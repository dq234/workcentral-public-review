// Consolidated Performance Optimizer
// Replaces multiple scattered performance optimization components

import { enhancedCache } from './enhancedCache';
import { initPerformanceSystems } from './index';

interface PerformanceMetrics {
  fcp: number;
  lcp: number;
  cls: number;
  fid: number;
  ttfb: number;
}

class ConsolidatedPerformanceOptimizer {
  private metrics: Partial<PerformanceMetrics> = {};
  private observers: PerformanceObserver[] = [];
  private isInitialized = false;

  async initialize(sessionId?: string, userId?: string) {
    if (this.isInitialized) return;
    
    try {
      // Initialize all performance systems
      const tools = initPerformanceSystems(sessionId, userId);
      
      // Set up Core Web Vitals monitoring
      this.setupWebVitalsMonitoring();
      
      // Initialize advanced optimizations
      this.setupAdvancedOptimizations();
      
      // Set up intelligent caching
      this.setupIntelligentCaching();
      
      this.isInitialized = true;
      
      return {
        isInitialized: true,
        tools,
        metrics: this.metrics
      };
    } catch (error) {
      console.warn('Performance optimization initialization failed:', error);
      return { isInitialized: false, error };
    }
  }

  private setupWebVitalsMonitoring() {
    if (!('PerformanceObserver' in window)) return;

    // Largest Contentful Paint
    const lcpObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        this.metrics.lcp = entry.startTime;
        this.reportMetric('LCP', entry.startTime);
      }
    });

    // First Input Delay
    const fidObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const fid = (entry as any).processingStart - entry.startTime;
        this.metrics.fid = fid;
        this.reportMetric('FID', fid);
      }
    });

    // Cumulative Layout Shift
    let clsValue = 0;
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!(entry as any).hadRecentInput) {
          clsValue += (entry as any).value;
        }
      }
      this.metrics.cls = clsValue;
      this.reportMetric('CLS', clsValue);
    });

    // First Contentful Paint
    const fcpObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === 'first-contentful-paint') {
          this.metrics.fcp = entry.startTime;
          this.reportMetric('FCP', entry.startTime);
        }
      }
    });

    try {
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      fidObserver.observe({ entryTypes: ['first-input'] });
      clsObserver.observe({ entryTypes: ['layout-shift'] });
      fcpObserver.observe({ entryTypes: ['paint'] });
      
      this.observers.push(lcpObserver, fidObserver, clsObserver, fcpObserver);
    } catch (error) {
      console.warn('Some Web Vitals metrics not supported:', error);
    }
  }

  private setupAdvancedOptimizations() {
    // Image optimization
    this.optimizeImages();
    
    // Script optimization
    this.optimizeScripts();
    
    // Critical resource preloading
    this.preloadCriticalResources();
    
    // Service worker setup
    this.setupServiceWorker();
  }

  private optimizeImages() {
    const images = document.querySelectorAll('img');
    images.forEach((img) => {
      if (!img.loading) img.loading = 'lazy';
      if (!img.decoding) img.decoding = 'async';
      if (!img.alt) img.alt = 'Image';
      
      // Add responsive sizes if not present
      if (!img.sizes && img.srcset) {
        img.sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw';
      }
    });
  }

  private optimizeScripts() {
    const scripts = document.querySelectorAll('script[src]');
    scripts.forEach((script) => {
      if (!script.hasAttribute('async') && !script.hasAttribute('defer')) {
        script.setAttribute('defer', '');
      }
    });
  }

  private preloadCriticalResources() {
    // Preload critical fonts
    const fontUrls = [
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'
    ];

    fontUrls.forEach(url => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'style';
      link.href = url;
      document.head.appendChild(link);
    });

    // Preconnect to external domains
    const domains = [
      'https://fonts.googleapis.com',
      'https://fonts.gstatic.com'
    ];

    domains.forEach(domain => {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = domain;
      link.crossOrigin = '';
      document.head.appendChild(link);
    });
  }

  private setupServiceWorker() {
    // Service Worker registration is now handled exclusively by VitePWA
    // No manual registration needed - prevents duplicate SW conflicts
  }

  private setupIntelligentCaching() {
    // Set up caching strategies for different content types
    enhancedCache.setStrategy('api-responses', { ttl: 300, maxSize: 100 });
    enhancedCache.setStrategy('user-data', { ttl: 600, maxSize: 50 });
    enhancedCache.setStrategy('static-assets', { ttl: 3600, maxSize: 200 });
    
    // Warm up critical cache entries
    enhancedCache.warmUp([
      {
        namespace: 'user-data',
        key: 'profile',
        factory: async () => {
          // This would fetch user profile data
          return null;
        }
      }
    ]);
  }

  private reportMetric(name: string, value: number) {
    const rating = this.getMetricRating(name, value);
    
    // Report to analytics
    if (window.gtag) {
      window.gtag('event', 'web_vitals', {
        event_category: 'Performance',
        event_label: name,
        value: Math.round(value),
        custom_map: { metric_rating: rating }
      });
    }

    // Log performance issues
    if (rating === 'poor') {
      console.warn(`Performance issue detected: ${name} = ${value.toFixed(2)}ms (${rating})`);
    }

    // Store in cache for monitoring
    enhancedCache.set('performance-metrics', `${name}-${Date.now()}`, {
      name,
      value,
      rating,
      timestamp: Date.now()
    });
  }

  private getMetricRating(name: string, value: number): 'good' | 'needs-improvement' | 'poor' {
    const thresholds = {
      FCP: { good: 1800, poor: 3000 },
      LCP: { good: 2500, poor: 4000 },
      FID: { good: 100, poor: 300 },
      CLS: { good: 0.1, poor: 0.25 },
      TTFB: { good: 800, poor: 1800 }
    };

    const threshold = thresholds[name as keyof typeof thresholds];
    if (!threshold) return 'good';

    if (value <= threshold.good) return 'good';
    if (value <= threshold.poor) return 'needs-improvement';
    return 'poor';
  }

  getMetrics() {
    return this.metrics;
  }

  getPerformanceStats() {
    return enhancedCache.getStats('performance-metrics');
  }

  cleanup() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
    this.isInitialized = false;
  }
}

export const consolidatedPerformanceOptimizer = new ConsolidatedPerformanceOptimizer();
export default consolidatedPerformanceOptimizer;