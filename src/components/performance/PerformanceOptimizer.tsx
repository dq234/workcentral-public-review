
import React, { useEffect } from 'react';

export const PerformanceOptimizer: React.FC = () => {
  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') return;

    // Optimize images after component mount
    const optimizeImages = () => {
      const images = document.querySelectorAll('img');
      images.forEach(img => {
        // Add lazy loading if not already present
        if (!img.loading && !img.hasAttribute('data-priority')) {
          img.loading = 'lazy';
        }
        
        // Add decoding attribute for better performance
        if (!img.decoding) {
          img.decoding = 'async';
        }

        // Add alt text if missing for accessibility
        if (!img.alt && !img.hasAttribute('aria-hidden')) {
          img.alt = 'Image';
        }

        // Optimize image dimensions to prevent layout shifts
        if (!img.width && !img.height && !img.style.width && !img.style.height) {
          img.style.maxWidth = '100%';
          img.style.height = 'auto';
        }
      });
    };

    // Optimize third-party scripts
    const optimizeScripts = () => {
      const scripts = document.querySelectorAll('script[src]');
      scripts.forEach(script => {
        if (!script.hasAttribute('async') && !script.hasAttribute('defer') && !script.hasAttribute('type')) {
          script.setAttribute('defer', '');
        }
      });
    };

    // Add ARIA labels to interactive elements without them
    const enhanceAccessibility = () => {
      // Add ARIA labels to buttons without accessible names
      const buttons = document.querySelectorAll('button:not([aria-label]):not([aria-labelledby])');
      buttons.forEach((button, index) => {
        if (!button.textContent?.trim()) {
          button.setAttribute('aria-label', `Button ${index + 1}`);
        }
      });

      // Add role attributes where needed
      const clickableElements = document.querySelectorAll('[onclick]:not(button):not(a):not([role])');
      clickableElements.forEach(element => {
        element.setAttribute('role', 'button');
        element.setAttribute('tabindex', '0');
      });
    };

    // Run optimizations
    optimizeImages();
    optimizeScripts();
    enhanceAccessibility();

    // Monitor Core Web Vitals
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'largest-contentful-paint') {
            console.log('LCP:', entry.startTime);
          }
          if (entry.entryType === 'first-input') {
            console.log('FID:', (entry as any).processingStart - entry.startTime);
          }
          if (entry.entryType === 'layout-shift') {
            if (!(entry as any).hadRecentInput) {
              console.log('CLS:', (entry as any).value);
            }
          }
        }
      });

      try {
        observer.observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift'] });
      } catch (error) {
        console.warn('Performance observer not supported for some metrics');
      }

      // Cleanup
      return () => {
        observer.disconnect();
      };
    }
  }, []);

  return null;
};
