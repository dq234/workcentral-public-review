import React from 'react';
import { Route } from 'react-router-dom';

// Critical pages - direct imports for performance
import BeautifulLandingPage from '@/pages/website/BeautifulLandingPage';
import RecraftLandingPage from '@/pages/website/RecraftLandingPage';

// Split route groups
import { aboutRoutes } from '@/routes/marketing/about-routes';
import { servicesRoutes } from '@/routes/marketing/services-routes';
import { workspaceRoutes } from '@/routes/marketing/workspace-routes';
import { partnershipsRoutes } from '@/routes/marketing/partnerships-routes';
import { supportRoutes } from '@/routes/marketing/support-routes';
import { learnRoutes } from '@/routes/marketing/learn-routes';
import { technologyRoutes } from '@/routes/marketing/technology-routes';
import { consultingRoutes } from '@/routes/marketing/consulting-routes';
import { clientsRoutes } from '@/routes/marketing/clients-routes';

/**
 * Marketing routes as Route elements (no wrapper Routes component)
 * These are intended to be spread inside an existing Routes component
 */
export const marketingRouteElements = () => {
  const merged = [
    ...aboutRoutes,
    ...servicesRoutes,
    ...workspaceRoutes,
    ...partnershipsRoutes,
    ...supportRoutes,
    ...learnRoutes,
    ...technologyRoutes,
    ...consultingRoutes,
    ...clientsRoutes,
  ];

  return (
    <>
      {/* Main Landing Pages */}
      <Route index element={<BeautifulLandingPage />} />
      <Route path="learn" element={<RecraftLandingPage />} />
      <Route path="recraft" element={<RecraftLandingPage />} />
      <Route path="talent" element={<RecraftLandingPage />} />

      {/* Grouped routes */}
      {merged.map((route, idx) => (
        <Route key={`marketing-${idx}`} path={route.path as string} element={route.element} />
      ))}
    </>
  );
};

/**
 * @deprecated Use marketingRouteElements() instead for proper route nesting
 * This component is kept for backward compatibility but wraps Routes which 
 * can cause nesting issues if used inside another Routes component
 */
export const MarketingRoutes: React.FC = () => {
  // Return the landing page directly without Routes wrapper
  // The actual routing is now handled by the parent Routes in App.tsx
  return <BeautifulLandingPage />;
};
