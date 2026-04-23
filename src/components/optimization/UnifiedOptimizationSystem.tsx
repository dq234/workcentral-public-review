import React, { useEffect, useMemo } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { isNativeApp, getPlatformInfo } from '@/utils/capacitor/platformDetector';
import { networkAwareLoader } from '@/utils/performance/networkAware';

interface OptimizationConfig {
  enableCriticalResourcePreload: boolean;
  enableProgressiveLoading: boolean;
  enableMobileOptimizations: boolean;
  enableWebVitalsTracking: boolean;
  enableServiceWorker: boolean;
  performanceBudget: {
    bundleSize: number;
    loadTime: number;
    cls: number;
    lcp: number;
    fid: number;
  };
}

const defaultConfig: OptimizationConfig = {
  enableCriticalResourcePreload: true,
  enableProgressiveLoading: true,
  enableMobileOptimizations: true,
  enableWebVitalsTracking: true,
  enableServiceWorker: true,
  performanceBudget: {
    bundleSize: 1000, // KB
    loadTime: 2000,   // ms
    cls: 0.1,
    lcp: 2500,        // ms
    fid: 100          // ms
  }
};

export const UnifiedOptimizationSystem: React.FC<{ config?: Partial<OptimizationConfig> }> = ({ 
  config = {} 
}) => {
  const isMobile = useIsMobile();
  const finalConfig = useMemo(() => ({ ...defaultConfig, ...config }), [config]);
  const platformInfo = useMemo(() => getPlatformInfo(), []);

  useEffect(() => {
    const optimize = async () => {
      // 1. Critical Resource Preloading
      if (finalConfig.enableCriticalResourcePreload) {
        preloadCriticalResources();
      }

      // 2. Mobile-Specific Optimizations
      if (finalConfig.enableMobileOptimizations && (isMobile || isNativeApp())) {
        applyMobileOptimizations();
      }

      // 3. Web Vitals Tracking
      if (finalConfig.enableWebVitalsTracking) {
        setupWebVitalsTracking();
      }

      // 4. Service Worker Registration - handled by VitePWA
      // No manual registration needed - VitePWA manages SW lifecycle

      // 5. Performance Budget Monitoring
      setupPerformanceBudgetMonitoring();

      // 6. Network-Aware Optimizations
      setupNetworkAwareOptimizations();
    };

    optimize();

    return () => {
      // Cleanup observers and listeners
      cleanupOptimizations();
    };
  }, [finalConfig, isMobile]);

  const preloadCriticalResources = () => {
    // Preload critical fonts
    const fontLink = document.createElement('link');
    fontLink.rel = 'preload';
    fontLink.href = '/fonts/inter-var.woff2';
    fontLink.as = 'font';
    fontLink.type = 'font/woff2';
    fontLink.crossOrigin = 'anonymous';
    document.head.appendChild(fontLink);

    // Preload critical images
    const heroImage = new Image();
    heroImage.src = '/lovable-uploads/cfa91795-9618-427e-b166-5e6eafae9a07.png';

    // Preload critical API endpoints
    const criticalEndpoints = ['/api/auth/user', '/api/workspace/active'];
    criticalEndpoints.forEach(endpoint => {
      fetch(endpoint, { method: 'HEAD' }).catch(() => {});
    });
  };

  const applyMobileOptimizations = () => {
    // Viewport optimization
    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) {
      viewport.setAttribute('content', 
        'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover'
      );
    }

    // Touch target optimization
    const style = document.createElement('style');
    style.textContent = `
      .touch-optimized {
        min-height: 44px;
        min-width: 44px;
        touch-action: manipulation;
      }
      
      .safe-area-optimized {
        padding-top: env(safe-area-inset-top);
        padding-bottom: env(safe-area-inset-bottom);
        padding-left: env(safe-area-inset-left);
        padding-right: env(safe-area-inset-right);
      }
      
      @media (max-width: 768px) {
        * {
          -webkit-tap-highlight-color: transparent;
        }
        
        input, textarea, select {
          font-size: 16px !important;
        }
      }
    `;
    document.head.appendChild(style);

    // Apply touch targets to interactive elements
    const interactiveElements = document.querySelectorAll('button, a, input[type="submit"], input[type="button"]');
    interactiveElements.forEach(element => {
      element.classList.add('touch-optimized');
    });
  };

  const setupWebVitalsTracking = () => {
    if ('PerformanceObserver' in window) {
      // Core Web Vitals tracking
      const observer = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          const metric = {
            name: entry.entryType,
            value: entry.startTime || (entry as any).value,
            timestamp: Date.now(),
            platform: platformInfo.platform,
            isMobile,
            isNative: isNativeApp(),
            connection: networkAwareLoader.getConnectionInfo()
          };

          // Send to analytics
          if (entry.entryType === 'largest-contentful-paint') {
            trackMetric('LCP', metric);
          } else if (entry.entryType === 'first-input') {
            trackMetric('FID', metric);
          } else if (entry.entryType === 'layout-shift' && !(entry as any).hadRecentInput) {
            trackMetric('CLS', metric);
          }
        });
      });

      try {
        observer.observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift'] });
      } catch (error) {
        console.warn('Performance observer not supported for some metrics');
      }
    }
  };

  // Service Worker registration removed - handled exclusively by VitePWA

  const setupPerformanceBudgetMonitoring = () => {
    // Monitor bundle size
    const resourceEntries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const bundleSize = resourceEntries
      .filter(entry => entry.name.includes('.js') || entry.name.includes('.css'))
      .reduce((total, entry) => total + (entry.transferSize || 0), 0) / 1024;

    if (bundleSize > finalConfig.performanceBudget.bundleSize) {
      console.warn(`Bundle size (${bundleSize.toFixed(2)}KB) exceeds budget (${finalConfig.performanceBudget.bundleSize}KB)`);
    }

    // Monitor load time
    const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
    if (loadTime > finalConfig.performanceBudget.loadTime) {
      console.warn(`Load time (${loadTime}ms) exceeds budget (${finalConfig.performanceBudget.loadTime}ms)`);
    }
  };

  const setupNetworkAwareOptimizations = () => {
    const connectionInfo = networkAwareLoader.getConnectionInfo();
    
    if (connectionInfo.isSlowConnection) {
      // Reduce image quality
      const images = document.querySelectorAll('img');
      images.forEach(img => {
        if (img.src && !img.dataset.optimized) {
          const url = new URL(img.src);
          url.searchParams.set('quality', '60');
          img.src = url.toString();
          img.dataset.optimized = 'true';
        }
      });
    }

    if (connectionInfo.dataSaverMode) {
      // Defer non-critical resources
      const nonCriticalImages = document.querySelectorAll('img[data-priority="low"]');
      nonCriticalImages.forEach(img => {
        img.setAttribute('loading', 'lazy');
      });
    }
  };

  const trackMetric = (name: string, metric: any) => {
    // Send to analytics service
    if (window.gtag) {
      window.gtag('event', 'web_vitals', {
        event_category: 'Performance',
        event_label: name,
        value: metric.value,
        custom_parameter_1: metric.platform,
        custom_parameter_2: metric.isMobile ? 'mobile' : 'desktop'
      });
    }

    // Also log for development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Web Vital] ${name}:`, metric);
    }
  };

  const cleanupOptimizations = () => {
    // Disconnect any observers
    if (window.performanceObserver) {
      window.performanceObserver.disconnect();
    }
  };

  return null; // This component only provides side effects
};

// Types for global window extensions
declare global {
  interface Window {
    performanceObserver?: PerformanceObserver;
  }
}