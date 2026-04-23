
import React, { Suspense } from 'react';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

// Lazy load heavy components
export const LazyAdvancedAnalyticsDashboard = React.lazy(() => import('@/components/analytics/AdvancedAnalyticsDashboard'));
// Removed LazyEnhancedAdminDashboard - consolidated into InternalDashboard
export const LazyCustomerDashboard = React.lazy(() => import('@/pages/app/CustomerDashboard'));
export const LazyUnifiedDashboard = React.lazy(() => import('@/pages/app/UnifiedDashboard'));
export const LazyCRMTool = React.lazy(() => import('@/pages/app/tools/CRMToolPage'));
export const LazyVirtualOfficeService = React.lazy(() => import('@/pages/app/services/virtual-office/VirtualOfficeService'));

// HOC for wrapping lazy components with suspense
export const withLazyLoading = <P extends object>(
  LazyComponent: React.LazyExoticComponent<React.ComponentType<P>>,
  fallback?: React.ReactNode
) => {
  return React.memo<P>((props: P) => (
    <Suspense fallback={fallback || <LoadingSpinner />}>
      <LazyComponent {...props as any} />
    </Suspense>
  ));
};

// Pre-wrapped components ready for use
export const OptimizedAdvancedAnalyticsDashboard = withLazyLoading(LazyAdvancedAnalyticsDashboard);
// Removed OptimizedAdminDashboard - consolidated into InternalDashboard
export const OptimizedCustomerDashboard = withLazyLoading(LazyCustomerDashboard);
export const OptimizedUnifiedDashboard = withLazyLoading(LazyUnifiedDashboard);
export const OptimizedCRMTool = withLazyLoading(LazyCRMTool);
export const OptimizedVirtualOfficeService = withLazyLoading(LazyVirtualOfficeService);
