
import React, { useEffect } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';

export const MobilePerformanceOptimizer: React.FC = () => {
  const isMobile = useIsMobile();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Set viewport meta tag for better mobile experience
    const setViewportMeta = () => {
      let viewport = document.querySelector('meta[name=viewport]');
      if (!viewport) {
        viewport = document.createElement('meta');
        viewport.setAttribute('name', 'viewport');
        document.head.appendChild(viewport);
      }
      viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover');
    };

    // Prevent zoom on iOS when focusing inputs
    const preventZoomOnFocus = () => {
      const inputs = document.querySelectorAll('input, textarea, select');
      inputs.forEach(input => {
        const htmlInput = input as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
        if (!htmlInput.style.fontSize || parseInt(htmlInput.style.fontSize) < 16) {
          htmlInput.style.fontSize = '16px';
        }
      });
    };

    // Add touch-friendly classes to interactive elements
    const optimizeTouchTargets = () => {
      const touchElements = document.querySelectorAll('button, a, [role="button"], input, select, textarea');
      touchElements.forEach(element => {
        const htmlElement = element as HTMLElement;
        if (!htmlElement.classList.contains('touch-target')) {
          htmlElement.classList.add('touch-target');
        }
      });
    };

    // Optimize touch interactions
    const optimizeTouchInteractions = () => {
      // Remove tap highlight on mobile devices
      const bodyStyle = document.body.style as any;
      bodyStyle.webkitTapHighlightColor = 'transparent';
      
      // Add touch-specific styles via CSS
      const touchStyles = document.createElement('style');
      touchStyles.textContent = `
        .touch-target {
          min-height: 44px;
          min-width: 44px;
          touch-action: manipulation;
        }
        
        /* Remove iOS button styling */
        button, input[type="submit"], input[type="button"] {
          -webkit-appearance: none;
          appearance: none;
        }
        
        /* Optimize touch scrolling */
        * {
          -webkit-overflow-scrolling: touch;
        }
      `;
      document.head.appendChild(touchStyles);
    };

    // Optimize images for mobile
    const optimizeImagesForMobile = () => {
      const images = document.querySelectorAll('img');
      images.forEach(img => {
        // Add responsive image loading
        if (isMobile && !img.hasAttribute('sizes')) {
          img.setAttribute('sizes', '(max-width: 768px) 100vw, 50vw');
        }
        
        // Reduce image quality on mobile for faster loading
        if (isMobile && img.src && !img.src.includes('quality=')) {
          const url = new URL(img.src, window.location.href);
          url.searchParams.set('quality', '85');
          img.src = url.toString();
        }
      });
    };

    // Handle safe area insets for notched devices
    const handleSafeAreaInsets = () => {
      document.documentElement.style.setProperty('--safe-area-inset-top', 'env(safe-area-inset-top, 0px)');
      document.documentElement.style.setProperty('--safe-area-inset-bottom', 'env(safe-area-inset-bottom, 0px)');
      document.documentElement.style.setProperty('--safe-area-inset-left', 'env(safe-area-inset-left, 0px)');
      document.documentElement.style.setProperty('--safe-area-inset-right', 'env(safe-area-inset-right, 0px)');
    };

    // Optimize scrolling performance
    const optimizeScrolling = () => {
      document.body.style.overscrollBehavior = 'contain';
    };

    // Run optimizations
    setViewportMeta();
    preventZoomOnFocus();
    optimizeTouchTargets();
    optimizeTouchInteractions();
    optimizeImagesForMobile();
    handleSafeAreaInsets();
    optimizeScrolling();

    // Re-run optimizations when DOM changes
    const observer = new MutationObserver(() => {
      setTimeout(() => {
        preventZoomOnFocus();
        optimizeTouchTargets();
        optimizeImagesForMobile();
      }, 100);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    return () => observer.disconnect();
  }, [isMobile]);

  return null;
};
