import React, { Suspense } from 'react';
import { RouteObject } from 'react-router-dom';
import { OptimizedLoadingPage } from '@/components/loading/OptimizedLoadingPage';

const AboutPage = React.lazy(() => import('@/pages/website/AboutPage'));
const CareersPage = React.lazy(() => import('@/pages/website/CareersPage'));
const OrganizationCareersPage = React.lazy(() => import('@/pages/website/OrganizationCareersPage'));
const JobDetailsPage = React.lazy(() => import('@/pages/website/JobDetailsPage'));
const ContactPage = React.lazy(() => import('@/pages/website/ContactPage'));
const CorporateProfile = React.lazy(() => import('@/pages/CorporateProfile'));
const ReferralPage = React.lazy(() => import('@/pages/website/ReferralPage'));

const wrap = (Comp: React.LazyExoticComponent<React.ComponentType<any>>) => (
  <Suspense fallback={<OptimizedLoadingPage />}>
    <Comp />
  </Suspense>
);

export const aboutRoutes: RouteObject[] = [
  { path: 'about', element: wrap(AboutPage) },
  
  { path: 'corporate-profile', element: wrap(CorporateProfile) },
  { path: 'careers', element: wrap(CareersPage) },
  { path: 'careers/refer', element: wrap(ReferralPage) },
  { path: 'careers/:orgId', element: wrap(OrganizationCareersPage) },
  { path: 'careers/:orgId/jobs/:jobId', element: wrap(JobDetailsPage) },
  { path: 'contact', element: wrap(ContactPage) },
];
