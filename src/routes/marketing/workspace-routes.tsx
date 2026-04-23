import React, { Suspense } from 'react';
import { Navigate, RouteObject } from 'react-router-dom';
import { OptimizedLoadingPage } from '@/components/loading/OptimizedLoadingPage';

// Office & Workspace
const UnifiedBookingPage = React.lazy(() => import('@/pages/website/UnifiedBookingPage'));
const LocationsPage = React.lazy(() => import('@/pages/website/LocationsPage'));

// Spaces Catalogue & Community Pages
const SpacesLandingPage = React.lazy(() => import('@/pages/spaces/SpacesLandingPage'));
const SpacesCategoryPage = React.lazy(() => import('@/pages/spaces/SpacesCategoryPage'));
const SpaceDetailPage = React.lazy(() => import('@/pages/spaces/SpaceDetailPage'));
const CoworkingCommunityPage = React.lazy(() => import('@/pages/spaces/CoworkingCommunityPage'));

// Location SEO Landing Pages
const LagosPage = React.lazy(() => import('@/pages/website/locations/LagosPage'));
const AbujaPage = React.lazy(() => import('@/pages/website/locations/AbujaPage'));
const PortHarcourtPage = React.lazy(() => import('@/pages/website/locations/PortHarcourtPage'));
const IbadanPage = React.lazy(() => import('@/pages/website/locations/IbadanPage'));
const KanoPage = React.lazy(() => import('@/pages/website/locations/KanoPage'));

// Location-Specific Service Pages
const VirtualOfficeLagosPage = React.lazy(() => import('@/pages/website/locations/VirtualOfficeLagosPage'));
const VirtualOfficeAbujaPage = React.lazy(() => import('@/pages/website/locations/VirtualOfficeAbujaPage'));
const VirtualOfficePortHarcourtPage = React.lazy(() => import('@/pages/website/locations/VirtualOfficePortHarcourtPage'));

const wrap = (Comp: React.LazyExoticComponent<React.ComponentType<any>>) => (
  <Suspense fallback={<OptimizedLoadingPage />}>
    <Comp />
  </Suspense>
);

export const workspaceRoutes: RouteObject[] = [
  // Consolidated Booking Routes
  // /book is handled as a standalone route in App.tsx (canonical)
  { path: 'booking', element: <Navigate to="/book" replace /> },
  { path: 'unified-booking', element: <Navigate to="/book" replace /> },
  { path: 'book-a-room', element: <Navigate to="/book?service=meeting-room" replace /> },

  // Coworking Community Page (storytelling page)
  { path: 'coworking', element: wrap(CoworkingCommunityPage) },
  { path: 'coworking-spaces', element: wrap(CoworkingCommunityPage) },
  
  // Other workspace pages
  { path: 'meeting-rooms', element: <Navigate to="/services/meeting-rooms" replace /> },
  { path: 'office-suites', element: <Navigate to="/services/physical-office" replace /> },
  { path: 'locations', element: wrap(LocationsPage) },

  // Spaces Catalogue - order matters: more specific routes first
  { path: 'spaces/:category/:locationSlug/:roomId', element: wrap(SpaceDetailPage) },
  { path: 'spaces/:category', element: wrap(SpacesCategoryPage) },
  { path: 'spaces', element: wrap(SpacesLandingPage) },

  // Location SEO Landing Pages
  { path: 'locations/lagos', element: wrap(LagosPage) },
  { path: 'locations/abuja', element: wrap(AbujaPage) },
  { path: 'locations/port-harcourt', element: wrap(PortHarcourtPage) },
  { path: 'locations/ibadan', element: wrap(IbadanPage) },
  { path: 'locations/kano', element: wrap(KanoPage) },

  // Location-Specific Virtual Office Pages
  { path: 'virtual-office-lagos', element: wrap(VirtualOfficeLagosPage) },
  { path: 'virtual-office-abuja', element: wrap(VirtualOfficeAbujaPage) },
  { path: 'virtual-office-port-harcourt', element: wrap(VirtualOfficePortHarcourtPage) },

  // Legacy redirects → canonical /spaces (301 equivalent)
  { path: 'workspaces', element: <Navigate to="/spaces" replace /> },
  { path: 'catalogue', element: <Navigate to="/spaces" replace /> },
];
