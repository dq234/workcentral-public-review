import React, { useEffect } from 'react';
import { useGlobalMobile } from './GlobalMobileProvider';
import { networkAwareLoader } from '@/utils/performance/networkAware';

export const UnifiedMobileOptimizer: React.FC = () => {
  const { isMobile, isNative, platform, screenSize } = useGlobalMobile();

  useEffect(() => {
    if (!isMobile) return;

    const optimizeForMobile = () => {
      // Set viewport meta for optimal mobile display
      setViewportMeta();
      
      // Optimize touch interactions
      optimizeTouchTargets();
      
      // Prevent zoom on input focus (iOS)
      preventZoomOnFocus();
      
      // Optimize images based on network and device
      optimizeImages();
      
      // Set safe area CSS variables
      handleSafeAreaInsets();
      
      // Optimize scrolling behavior
      optimizeScrolling();
      
      // Set mobile-specific CSS classes
      setMobileClasses();
      
      // Apply network-aware optimizations
      applyNetworkOptimizations();
    };

    const setViewportMeta = () => {
      let viewport = document.querySelector('meta[name="viewport"]');
      if (!viewport) {
        viewport = document.createElement('meta');
        viewport.setAttribute('name', 'viewport');
        document.head.appendChild(viewport);
      }
      
      const content = [
        'width=device-width',
        'initial-scale=1.0',
        'maximum-scale=1.0',
        'user-scalable=no',
        'viewport-fit=cover'
      ].join(', ');
      
      viewport.setAttribute('content', content);
    };

    const optimizeTouchTargets = () => {
      const selectors = [
        'button', 'a', '[role="button"]', 
        'input[type="button"]', 'input[type="submit"]',
        '.touch-target', '[data-touch-target]'
      ];

      selectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
          const element = el as HTMLElement;
          if (!element.classList.contains('touch-optimized')) {
            element.classList.add('touch-optimized');
            element.style.minHeight = '44px';
            element.style.minWidth = '44px';
            element.style.touchAction = 'manipulation';
          }
        });
      });
    };

    const preventZoomOnFocus = () => {
      if (platform === 'ios') {
        document.querySelectorAll('input, select, textarea').forEach(el => {
          const element = el as HTMLElement;
          if (element.style.fontSize !== '16px') {
            element.style.fontSize = '16px';
          }
        });
      }
    };

    const optimizeImages = () => {
      const quality = networkAwareLoader.getImageQuality();
      const shouldLazyLoad = networkAwareLoader.shouldLazyLoad();

      document.querySelectorAll('img').forEach(img => {
        // Add lazy loading
        if (shouldLazyLoad && !img.hasAttribute('loading')) {
          img.setAttribute('loading', 'lazy');
        }
        
        // Add decode async
        img.setAttribute('decoding', 'async');
        
        // Set sizes for responsive images
        if (!img.hasAttribute('sizes') && img.hasAttribute('srcset')) {
          const sizes = screenSize === 'mobile' ? '100vw' : 
                       screenSize === 'sm' ? '50vw' : '33vw';
          img.setAttribute('sizes', sizes);
        }
        
        // Add quality parameter for supported formats
        const src = img.src;
        if (src && (src.includes('.jpg') || src.includes('.jpeg') || src.includes('.webp'))) {
          const url = new URL(src);
          if (!url.searchParams.has('quality')) {
            url.searchParams.set('quality', quality.toString());
            img.src = url.toString();
          }
        }
        
        // Add alt text if missing
        if (!img.hasAttribute('alt')) {
          img.setAttribute('alt', '');
        }
      });
    };

    const handleSafeAreaInsets = () => {
      if (isNative) {
        const root = document.documentElement;
        root.style.setProperty('--safe-area-inset-top', 'env(safe-area-inset-top, 0px)');
        root.style.setProperty('--safe-area-inset-bottom', 'env(safe-area-inset-bottom, 0px)');
        root.style.setProperty('--safe-area-inset-left', 'env(safe-area-inset-left, 0px)');
        root.style.setProperty('--safe-area-inset-right', 'env(safe-area-inset-right, 0px)');
      }
    };

    const optimizeScrolling = () => {
      document.body.style.overscrollBehavior = 'none';
      (document.body.style as any).webkitOverflowScrolling = 'touch';
      
      // Remove highlight on tap
      (document.body.style as any).webkitTapHighlightColor = 'transparent';
      (document.body.style as any).webkitTouchCallout = 'none';
      (document.body.style as any).webkitUserSelect = 'none';
    };

    const setMobileClasses = () => {
      document.body.classList.add('mobile-optimized');
      document.body.classList.add(`platform-${platform}`);
      document.body.classList.add(`screen-${screenSize}`);
      
      if (isNative) {
        document.body.classList.add('native-app');
      }
    };

    const applyNetworkOptimizations = () => {
      const connectionInfo = networkAwareLoader.getConnectionInfo();
      
      if (connectionInfo.isSlowConnection) {
        document.body.classList.add('slow-connection');
      }
      
      if (connectionInfo.dataSaverMode) {
        document.body.classList.add('data-saver');
      }
    };

    // Run initial optimization
    optimizeForMobile();

    // Re-optimize when DOM changes
    const observer = new MutationObserver((mutations) => {
      let shouldReoptimize = false;
      
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const element = node as Element;
              if (element.tagName === 'IMG' || 
                  element.querySelector('img, button, a, input')) {
                shouldReoptimize = true;
              }
            }
          });
        }
      });
      
      if (shouldReoptimize) {
        setTimeout(() => {
          optimizeTouchTargets();
          optimizeImages();
        }, 100);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    return () => {
      observer.disconnect();
    };
  }, [isMobile, isNative, platform, screenSize]);

  return null;
};