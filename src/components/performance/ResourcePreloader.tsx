
import { useEffect } from 'react';

interface ResourcePreloaderProps {
  criticalImages?: string[];
  criticalFonts?: string[];
}

export const ResourcePreloader: React.FC<ResourcePreloaderProps> = ({
  criticalImages = [],
  criticalFonts = []
}) => {
  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') return;

    // Preload critical images with error handling
    criticalImages.forEach(src => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = src;
      link.onload = () => console.log(`Preloaded image: ${src}`);
      link.onerror = () => console.warn(`Failed to preload image: ${src}`);
      document.head.appendChild(link);
    });

    // Preload critical fonts with error handling
    criticalFonts.forEach(src => {
      // Check if already preloaded
      const existing = document.querySelector(`link[href="${src}"]`);
      if (existing) return;

      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'font';
      link.type = 'font/woff2';
      link.crossOrigin = 'anonymous';
      link.href = src;
      link.onload = () => console.log(`Preloaded font: ${src}`);
      link.onerror = () => console.warn(`Failed to preload font: ${src}`);
      document.head.appendChild(link);
    });

    // Cleanup function
    return () => {
      // Remove preload links if component unmounts
      [...criticalImages, ...criticalFonts].forEach(src => {
        const link = document.querySelector(`link[href="${src}"][rel="preload"]`);
        if (link && link.parentNode) {
          link.parentNode.removeChild(link);
        }
      });
    };
  }, [criticalImages, criticalFonts]);

  return null;
};
