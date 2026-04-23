import React, { Suspense } from 'react';
import { Navigate, RouteObject } from 'react-router-dom';
import { OptimizedLoadingPage } from '@/components/loading/OptimizedLoadingPage';

// Technology Pages
const BizavestPage = React.lazy(() => import('@/pages/website/technology/BizavestPage'));
const WebDevelopmentPage = React.lazy(() => import('@/pages/website/technology/WebDevelopmentPage'));
const MobileDevelopmentPage = React.lazy(() => import('@/pages/website/technology/MobileDevelopmentPage'));
const SaasImplementationPage = React.lazy(() => import('@/pages/website/technology/SaasImplementationPage'));

const wrap = (Comp: React.LazyExoticComponent<React.ComponentType<any>>) => (
  <Suspense fallback={<OptimizedLoadingPage />}>
    <Comp />
  </Suspense>
);

export const technologyRoutes: RouteObject[] = [
  { path: 'technology/bizavest', element: wrap(BizavestPage) },
  { path: 'technology/web-development', element: wrap(WebDevelopmentPage) },
  { path: 'technology/mobile-development', element: wrap(MobileDevelopmentPage) },
  { path: 'technology/saas-crm-erp', element: wrap(SaasImplementationPage) },
];