import React, { Suspense } from 'react';
import { RouteObject } from 'react-router-dom';
import { OptimizedLoadingPage } from '@/components/loading/OptimizedLoadingPage';

// Client Pages
const ClientsPage = React.lazy(() => import('@/pages/website/ClientsPage'));
const CaseStudiesPage = React.lazy(() => import('@/pages/website/CaseStudiesPage'));

const wrap = (Comp: React.LazyExoticComponent<React.ComponentType<any>>) => (
  <Suspense fallback={<OptimizedLoadingPage />}>
    <Comp />
  </Suspense>
);

export const clientsRoutes: RouteObject[] = [
  { path: 'clients', element: wrap(ClientsPage) },
  { path: 'case-studies', element: wrap(CaseStudiesPage) },
];