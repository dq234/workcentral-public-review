import React, { Suspense } from 'react';
import { RouteObject } from 'react-router-dom';
import { OptimizedLoadingPage } from '@/components/loading/OptimizedLoadingPage';

const PartnershipsPage = React.lazy(() => import('@/pages/website/PartnershipsPage'));
const PartnershipsAgentsPage = React.lazy(() => import('@/pages/website/PartnershipsAgentsPage'));
const PartnershipsReferralPage = React.lazy(() => import('@/pages/website/PartnershipsReferralPage'));
const PropertyPartnersPage = React.lazy(() => import('@/pages/website/partnerships/PropertyPartnersPage'));
const RealEstateAgentPage = React.lazy(() => import('@/pages/website/partnerships/RealEstateAgentPage'));
const CommunitiesPage = React.lazy(() => import('@/pages/website/partnerships/CommunitiesPage'));
const FranchisePage = React.lazy(() => import('@/pages/website/partnerships/FranchisePage'));
const MembershipFAQsPage = React.lazy(() => import('@/pages/website/partnerships/MembershipFAQsPage'));

const wrap = (Comp: React.LazyExoticComponent<React.ComponentType<any>>) => (
  <Suspense fallback={<OptimizedLoadingPage />}>
    <Comp />
  </Suspense>
);

export const partnershipsRoutes: RouteObject[] = [
  { path: 'partnerships', element: wrap(PartnershipsPage) },
  { path: 'partnerships/agents', element: wrap(PartnershipsAgentsPage) },
  { path: 'partnerships/referrals', element: wrap(PartnershipsReferralPage) },
  { path: 'partnerships/franchise', element: wrap(FranchisePage) },
  { path: 'partnerships/property-partners', element: wrap(PropertyPartnersPage) },
  { path: 'partnerships/real-estate-agents', element: wrap(RealEstateAgentPage) },
  { path: 'partnerships/communities', element: wrap(CommunitiesPage) },
  { path: 'partnerships/membership-faqs', element: wrap(MembershipFAQsPage) },
];
