import { useMemo, useCallback, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

// Query cache optimization
export const useOptimizedQuery = (
  queryKey: string[],
  queryFn: () => Promise<any>,
  options?: {
    staleTime?: number;
    cacheTime?: number;
    refetchOnWindowFocus?: boolean;
  }
) => {
  const defaultOptions = {
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
    ...options
  };

  return useQuery({
    queryKey,
    queryFn,
    ...defaultOptions
  });
};

// Debounced search optimization
export const useDebounceCallback = <T extends any[]>(
  callback: (...args: T) => void,
  delay: number
) => {
  const timeoutRef = useRef<NodeJS.Timeout>();

  return useCallback((...args: T) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      callback(...args);
    }, delay);
  }, [callback, delay]);
};

// Memoized calculations
export const useMemoizedCalculations = <T, R>(
  data: T[],
  calculation: (data: T[]) => R,
  dependencies: any[] = []
) => {
  return useMemo(() => {
    if (!data?.length) return null;
    return calculation(data);
  }, [data, ...dependencies]);
};

// Virtualization helper for large lists
export const useVirtualization = (
  items: any[],
  containerHeight: number,
  itemHeight: number
) => {
  return useMemo(() => {
    const visibleCount = Math.ceil(containerHeight / itemHeight);
    const bufferCount = 5; // Extra items for smooth scrolling
    
    return {
      totalCount: items.length,
      visibleCount: visibleCount + bufferCount * 2,
      itemHeight,
      containerHeight
    };
  }, [items.length, containerHeight, itemHeight]);
};

// Bundle size optimization - lazy component loader
export const useLazyComponent = <T extends React.ComponentType<any>>(
  importFn: () => Promise<{ default: T }>
) => {
  const componentRef = useRef<T | null>(null);
  
  const loadComponent = useCallback(async () => {
    if (!componentRef.current) {
      const module = await importFn();
      componentRef.current = module.default;
    }
    return componentRef.current;
  }, [importFn]);

  return loadComponent;
};

// Cache management
export const useCacheManager = () => {
  const queryClient = useQueryClient();

  const invalidateQueries = useCallback((patterns: string[]) => {
    patterns.forEach(pattern => {
      queryClient.invalidateQueries({ queryKey: [pattern] });
    });
  }, [queryClient]);

  const prefetchQuery = useCallback((
    queryKey: string[],
    queryFn: () => Promise<any>
  ) => {
    queryClient.prefetchQuery({
      queryKey,
      queryFn,
      staleTime: 5 * 60 * 1000 // 5 minutes
    });
  }, [queryClient]);

  const clearCache = useCallback(() => {
    queryClient.clear();
  }, [queryClient]);

  return {
    invalidateQueries,
    prefetchQuery,
    clearCache
  };
};

// Performance monitoring
export const usePerformanceMonitor = () => {
  const measurePerformance = useCallback((name: string, fn: () => void) => {
    const start = performance.now();
    fn();
    const end = performance.now();
    console.log(`${name} took ${end - start} milliseconds`);
  }, []);

  const measureAsyncPerformance = useCallback(async (
    name: string, 
    fn: () => Promise<any>
  ) => {
    const start = performance.now();
    const result = await fn();
    const end = performance.now();
    console.log(`${name} took ${end - start} milliseconds`);
    return result;
  }, []);

  return {
    measurePerformance,
    measureAsyncPerformance
  };
};