
import React, { useEffect } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';

export const UnifiedPerformanceOptimizer: React.FC = () => {
  const isMobile = useIsMobile();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Consolidate all performance optimizations
    const optimizeAll = () => {
      // Image optimization
      const optimizeImages = () => {
        const images = document.querySelectorAll('img');
        images.forEach(img => {
          if (!img.loading && !img.hasAttribute('data-priority')) {
            img.loading = 'lazy';
          }
          if (!img.decoding) {
            img.decoding = 'async';
          }
          if (!img.alt && !img.hasAttribute('aria-hidden')) {
            img.alt = 'Image';
          }
          if (isMobile && !img.hasAttribute('sizes')) {
            img.setAttribute('sizes', '(max-width: 768px) 100vw, 50vw');
          }
        });
      };

      // Script optimization
      const optimizeScripts = () => {
        const scripts = document.querySelectorAll('script[src]');
        scripts.forEach(script => {
          if (!script.hasAttribute('async') && !script.hasAttribute('defer')) {
            script.setAttribute('defer', '');
          }
        });
      };

      // Mobile optimizations
      const optimizeMobile = () => {
        if (!isMobile) return;

        // Viewport optimization
        let viewport = document.querySelector('meta[name=viewport]');
        if (!viewport) {
          viewport = document.createElement('meta');
          viewport.setAttribute('name', 'viewport');
          document.head.appendChild(viewport);
        }
        viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover');

        // Touch target optimization
        const touchElements = document.querySelectorAll('button, a, [role="button"], input, select, textarea');
        touchElements.forEach(element => {
          const htmlElement = element as HTMLElement;
          if (!htmlElement.classList.contains('touch-target')) {
            htmlElement.classList.add('touch-target');
          }
          if (!htmlElement.style.fontSize || parseInt(htmlElement.style.fontSize) < 16) {
            htmlElement.style.fontSize = '16px';
          }
        });

        // Safe area handling
        document.documentElement.style.setProperty('--safe-area-inset-top', 'env(safe-area-inset-top, 0px)');
        document.documentElement.style.setProperty('--safe-area-inset-bottom', 'env(safe-area-inset-bottom, 0px)');
        document.documentElement.style.setProperty('--safe-area-inset-left', 'env(safe-area-inset-left, 0px)');
        document.documentElement.style.setProperty('--safe-area-inset-right', 'env(safe-area-inset-right, 0px)');
      };

      // Run all optimizations
      optimizeImages();
      optimizeScripts();
      optimizeMobile();
    };

    // Initial optimization
    optimizeAll();

    // Re-optimize on DOM changes
    const observer = new MutationObserver(() => {
      setTimeout(optimizeAll, 100);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    return () => observer.disconnect();
  }, [isMobile]);

  return null;
};
