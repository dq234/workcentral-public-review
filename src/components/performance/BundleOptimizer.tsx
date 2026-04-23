
import React, { useEffect } from 'react';
import { preloadCriticalModules, lazyLoadNonCritical, addResourceHints, inlineCriticalCSS } from '@/utils/performance/bundleOptimizer';

export const BundleOptimizer: React.FC = () => {
  useEffect(() => {
    // Inline critical CSS first
    inlineCriticalCSS();
    
    // Add resource hints
    addResourceHints();
    
    // Preload critical modules
    preloadCriticalModules();
    
    // Lazy load non-critical modules during idle time
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => {
        lazyLoadNonCritical();
      });
    } else {
      // Fallback for browsers without requestIdleCallback
      setTimeout(lazyLoadNonCritical, 2000);
    }
    
    // Optimize fonts
    const optimizeFonts = () => {
      const fontLinks = document.querySelectorAll('link[href*="fonts.googleapis.com"]');
      fontLinks.forEach((link: HTMLLinkElement) => {
        const href = link.getAttribute('href');
        if (href && !href.includes('display=swap')) {
          const separator = href.includes('?') ? '&' : '?';
          link.setAttribute('href', `${href}${separator}display=swap`);
        }
      });
    };
    
    optimizeFonts();
  }, []);

  return null;
};
