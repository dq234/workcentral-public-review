
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { memoryCache } from '@/utils/cache/cacheUtils';

interface PerformanceMetrics {
  renderTime: number;
  mountTime: number;
  updateCount: number;
}

export const useOptimizedPerformance = (componentName: string) => {
  const mountTimeRef = useRef<number>(Date.now());
  const renderCountRef = useRef<number>(0);
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    renderTime: 0,
    mountTime: 0,
    updateCount: 0,
  });

  // Track render performance
  useEffect(() => {
    const renderStart = performance.now();
    renderCountRef.current += 1;
    
    const renderEnd = performance.now();
    const renderTime = renderEnd - renderStart;
    const mountTime = Date.now() - mountTimeRef.current;
    
    setMetrics({
      renderTime,
      mountTime,
      updateCount: renderCountRef.current,
    });

    // Log performance metrics for monitoring
    if (renderTime > 16) { // Warn if render takes longer than one frame
      console.warn(`[Performance] ${componentName} render took ${renderTime.toFixed(2)}ms`);
    }
  });

  // Memoized cache function
  const memoizedCache = useCallback(<T,>(
    key: string,
    factory: () => T,
    ttl: number = 300
  ): T => {
    const cached = memoryCache.get<T>(key);
    if (cached !== null) return cached;
    
    const value = factory();
    memoryCache.set(key, value, ttl);
    return value;
  }, []);

  // Debounced function utility
  const useDebouncedCallback = useCallback(<T extends any[]>(
    callback: (...args: T) => void,
    delay: number
  ) => {
    const timeoutRef = useRef<NodeJS.Timeout>();
    
    return useCallback((...args: T) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => callback(...args), delay);
    }, [callback, delay]);
  }, []);

  return {
    metrics,
    memoizedCache,
    useDebouncedCallback,
  };
};

// Hook for optimizing expensive calculations
export const useOptimizedMemo = <T,>(
  factory: () => T,
  deps: React.DependencyList,
  cacheKey?: string
): T => {
  const memoizedValue = React.useMemo(() => {
    if (cacheKey) {
      const cached = memoryCache.get<T>(cacheKey);
      if (cached !== null) return cached;
    }
    
    const value = factory();
    
    if (cacheKey) {
      memoryCache.set(cacheKey, value, 300); // 5 minutes cache
    }
    
    return value;
  }, deps);

  return memoizedValue;
};
