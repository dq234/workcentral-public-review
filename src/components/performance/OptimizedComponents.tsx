
import React from 'react';
import { useOptimizedPerformance } from '@/hooks/useOptimizedPerformance';

// HOC for performance optimization
export const withPerformanceOptimization = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  componentName: string
) => {
  const OptimizedComponent = React.memo((props: P) => {
    const { metrics } = useOptimizedPerformance(componentName);
    
    return <WrappedComponent {...props} />;
  });
  
  OptimizedComponent.displayName = `Optimized(${componentName})`;
  return OptimizedComponent;
};

// Virtualized list component for large datasets
interface VirtualizedListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  itemHeight: number;
  containerHeight: number;
  className?: string;
}

export const VirtualizedList = <T,>({
  items,
  renderItem,
  itemHeight,
  containerHeight,
  className,
}: VirtualizedListProps<T>) => {
  const [scrollTop, setScrollTop] = React.useState(0);
  
  const visibleItemsCount = Math.ceil(containerHeight / itemHeight) + 2;
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - 1);
  const endIndex = Math.min(items.length, startIndex + visibleItemsCount);
  
  const visibleItems = items.slice(startIndex, endIndex);
  
  const handleScroll = React.useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);
  
  return (
    <div
      className={className}
      style={{ height: containerHeight, overflow: 'auto' }}
      onScroll={handleScroll}
    >
      <div style={{ height: items.length * itemHeight, position: 'relative' }}>
        {visibleItems.map((item, index) => (
          <div
            key={startIndex + index}
            style={{
              position: 'absolute',
              top: (startIndex + index) * itemHeight,
              height: itemHeight,
              width: '100%',
            }}
          >
            {renderItem(item, startIndex + index)}
          </div>
        ))}
      </div>
    </div>
  );
};

// Optimized heavy computation component
export const OptimizedHeavyComponent: React.FC<{
  data: any[];
  computeExpensiveValue: (data: any[]) => any;
  cacheKey?: string;
}> = React.memo(({ data, computeExpensiveValue, cacheKey }) => {
  const { memoizedCache } = useOptimizedPerformance('OptimizedHeavyComponent');
  
  const result = memoizedCache(
    cacheKey || `heavy-computation-${JSON.stringify(data).slice(0, 50)}`,
    () => computeExpensiveValue(data),
    600 // 10 minutes cache
  );
  
  return <div>{JSON.stringify(result)}</div>;
});

OptimizedHeavyComponent.displayName = 'OptimizedHeavyComponent';
