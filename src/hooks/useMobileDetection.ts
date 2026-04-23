import { useState, useEffect } from 'react';

export const useMobileDetection = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [screenSize, setScreenSize] = useState<'mobile' | 'tablet' | 'desktop' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'>('desktop');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('landscape');

  useEffect(() => {
    const checkDevice = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
      
      // Set screen size with Tailwind-like breakpoints
      if (width < 640) {
        setScreenSize('mobile');
      } else if (width >= 640 && width < 768) {
        setScreenSize('sm');
      } else if (width >= 768 && width < 1024) {
        setScreenSize('md');
      } else if (width >= 1024 && width < 1280) {
        setScreenSize('lg');
      } else if (width >= 1280 && width < 1536) {
        setScreenSize('xl');
      } else {
        setScreenSize('2xl');
      }
      
      // Set orientation
      setOrientation(height > width ? 'portrait' : 'landscape');
    };

    checkDevice();
    window.addEventListener('resize', checkDevice);
    window.addEventListener('orientationchange', checkDevice);

    return () => {
      window.removeEventListener('resize', checkDevice);
      window.removeEventListener('orientationchange', checkDevice);
    };
  }, []);

  return { 
    isMobile, 
    isTablet, 
    isDesktop: !isMobile && !isTablet,
    screenSize,
    orientation
  };
};