
import React, { Suspense } from 'react';
import { OptimizedLoadingPage } from '@/components/loading/OptimizedLoadingPage';

// Lazy load the heavy dashboard component
const LazyUnifiedDashboard = React.lazy(() => import('@/pages/app/UnifiedDashboard'));

const DashboardOverview: React.FC = () => {
  return (
    <Suspense fallback={<OptimizedLoadingPage type="dashboard" />}>
      <LazyUnifiedDashboard />
    </Suspense>
  );
};

export default DashboardOverview;
