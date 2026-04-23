import React, { Suspense } from 'react';
import { Navigate, RouteObject } from 'react-router-dom';
import { OptimizedLoadingPage } from '@/components/loading/OptimizedLoadingPage';

// Consulting Pages
const HRRecruitmentPage = React.lazy(() => import('@/pages/website/consulting/HRRecruitmentPage'));
const RecraftTrainingPage = React.lazy(() => import('@/pages/website/consulting/RecraftTrainingPage'));
const BusinessClinicPage = React.lazy(() => import('@/pages/website/consulting/BusinessClinicPage'));
const CertificationPage = React.lazy(() => import('@/pages/website/consulting/CertificationPage'));

const wrap = (Comp: React.LazyExoticComponent<React.ComponentType<any>>) => (
  <Suspense fallback={<OptimizedLoadingPage />}>
    <Comp />
  </Suspense>
);

export const consultingRoutes: RouteObject[] = [
  { path: 'consulting/hr-recruitment', element: wrap(HRRecruitmentPage) },
  { path: 'consulting/recraft', element: wrap(RecraftTrainingPage) },
  { path: 'consulting/business-clinic', element: wrap(BusinessClinicPage) },
  { path: 'consulting/certification', element: wrap(CertificationPage) },
];