
import React, { Suspense } from 'react';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface LazyWrapperProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  errorBoundary?: boolean;
}

export const LazyWrapper: React.FC<LazyWrapperProps> = ({
  children,
  fallback = <LoadingSpinner />,
  errorBoundary = true
}) => {
  const content = (
    <Suspense fallback={fallback}>
      {children}
    </Suspense>
  );

  if (errorBoundary) {
    return (
      <div className="min-h-[200px] flex items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
};

// HOC for creating lazy components with proper TypeScript support
export const withLazyLoading = <P extends object = {}>(
  Component: React.LazyExoticComponent<React.ComponentType<P>>,
  fallback?: React.ReactNode
) => {
  const WrappedComponent = React.forwardRef<any, P>((props, ref) => (
    <LazyWrapper fallback={fallback}>
      <Component {...props as any} ref={ref} />
    </LazyWrapper>
  ));

  // Set display name for debugging - access the component name safely
  const getComponentName = (): string => {
    try {
      // Try to get the name from the lazy component's payload
      const lazyComponent = Component as any;
      if (lazyComponent._payload && lazyComponent._payload._result) {
        return lazyComponent._payload._result.displayName || 
               lazyComponent._payload._result.name || 
               'Component';
      }
      return 'Component';
    } catch {
      return 'Component';
    }
  };

  WrappedComponent.displayName = `withLazyLoading(${getComponentName()})`;
  
  return React.memo(WrappedComponent);
};
