
import React, { createContext, useContext, useEffect, useState } from 'react';

interface PerformanceMetrics {
  loadTime: number;
  renderTime: number;
  memoryUsage: number;
}

interface PerformanceContextType {
  metrics: PerformanceMetrics;
  isOptimized: boolean;
}

const PerformanceContext = createContext<PerformanceContextType>({
  metrics: { loadTime: 0, renderTime: 0, memoryUsage: 0 },
  isOptimized: false
});

export const usePerformanceMetrics = () => {
  const context = useContext(PerformanceContext);
  if (!context) {
    throw new Error('usePerformanceMetrics must be used within PerformanceProvider');
  }
  return context;
};

interface PerformanceProviderProps {
  children: React.ReactNode;
}

export const PerformanceProvider: React.FC<PerformanceProviderProps> = ({ children }) => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    loadTime: 0,
    renderTime: 0,
    memoryUsage: 0
  });
  const [isOptimized, setIsOptimized] = useState(false);

  useEffect(() => {
    // Performance monitoring
    const measurePerformance = () => {
      if ('performance' in window) {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        const loadTime = navigation.loadEventEnd - navigation.loadEventStart;
        
        // Memory usage (if available)
        const memoryUsage = (performance as any).memory?.usedJSHeapSize || 0;
        
        setMetrics({
          loadTime,
          renderTime: performance.now(),
          memoryUsage
        });
        
        // Consider app optimized if load time is under 3 seconds
        setIsOptimized(loadTime < 3000);
      }
    };

    // Measure after component mount
    setTimeout(measurePerformance, 1000);

    // Re-measure on route changes
    const handleRouteChange = () => {
      setTimeout(measurePerformance, 500);
    };

    window.addEventListener('popstate', handleRouteChange);
    return () => window.removeEventListener('popstate', handleRouteChange);
  }, []);

  const value = {
    metrics,
    isOptimized
  };

  return (
    <PerformanceContext.Provider value={value}>
      {children}
    </PerformanceContext.Provider>
  );
};
