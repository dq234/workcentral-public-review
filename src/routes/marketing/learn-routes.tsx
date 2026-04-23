import React, { Suspense } from 'react';
import { RouteObject, Navigate, useLocation } from 'react-router-dom';
import { OptimizedLoadingPage } from '@/components/loading/OptimizedLoadingPage';

// Learn - Recraft & Sales (Lazy loaded)
const RecraftRecruitLanding = React.lazy(() => import('@/pages/website/RecraftRecruitLanding'));
const RecraftJobsPortal = React.lazy(() => import('@/pages/website/RecraftJobsPortal'));
const RecraftHirePage = React.lazy(() => import('@/pages/website/RecraftHirePage'));
const JobDetailPage = React.lazy(() => import('@/pages/website/jobs/JobDetailPage'));
const JobApplicationPage = React.lazy(() => import('@/pages/website/jobs/JobApplicationPage'));

const SalesFundamentalsPage = React.lazy(() => import('@/pages/website/learn/SalesFundamentalsPage'));
const SalesCategoryPage = React.lazy(() => import('@/pages/website/learn/SalesCategoryPage'));
const SalesAdvancedPage = React.lazy(() => import('@/pages/website/learn/SalesAdvancedPage'));
const SalesMasteryPage = React.lazy(() => import('@/pages/website/learn/SalesMasteryPage'));

// Course catalog pages
const LearnCourseCatalogPage = React.lazy(() => import('@/pages/website/learn/LearnCourseCatalogPage'));
const LearnCourseDetailPage = React.lazy(() => import('@/pages/website/learn/LearnCourseDetailPage'));

// Checkout & Verification pages
const LearnCheckoutPage = React.lazy(() => import('@/pages/website/learn/LearnCheckoutPage'));
const LearnVerifyPage = React.lazy(() => import('@/pages/website/learn/LearnVerifyPage'));

const wrap = (Comp: React.LazyExoticComponent<React.ComponentType<any>>) => (
  <Suspense fallback={<OptimizedLoadingPage />}>
    <Comp />
  </Suspense>
);

// Redirect component that preserves query params
const RedirectWithParams: React.FC<{ to: string }> = ({ to }) => {
  const location = useLocation();
  return <Navigate to={`${to}${location.search}`} replace />;
};

export const learnRoutes: RouteObject[] = [
  // ========== CANONICAL ROUTES ==========
  
  // Recruitment
  { path: 'learn/recruit', element: wrap(RecraftRecruitLanding) },
  { path: 'learn/jobs', element: wrap(RecraftJobsPortal) },
  { path: 'learn/jobs/:id', element: wrap(JobDetailPage) },
  { path: 'learn/jobs/:id/apply', element: wrap(JobApplicationPage) },
  { path: 'learn/hire', element: wrap(RecraftHirePage) },

  // Sales Training (CANONICAL: /learn/sales/*)
  { path: 'learn/sales', element: wrap(SalesCategoryPage) },
  { path: 'learn/sales/fundamentals', element: wrap(SalesFundamentalsPage) },
  { path: 'learn/sales/advanced', element: wrap(SalesAdvancedPage) },
  { path: 'learn/sales/mastery', element: wrap(SalesMasteryPage) },
  
  // Course Catalog (PUBLIC)
  { path: 'learn/courses', element: wrap(LearnCourseCatalogPage) },
  { path: 'learn/courses/:slug', element: wrap(LearnCourseDetailPage) },
  
  // Checkout (PUBLIC)
  { path: 'learn/checkout/:courseId', element: wrap(LearnCheckoutPage) },
  // /learn/verify is handled canonically by lms-routes.tsx in App.tsx
  
  // ========== REDIRECTS (SEO-friendly) ==========
  // Deprecated dashed routes → canonical nested routes
  { 
    path: 'learn/sales-fundamentals', 
    element: <RedirectWithParams to="/learn/sales/fundamentals" /> 
  },
  { 
    path: 'learn/sales-advanced', 
    element: <RedirectWithParams to="/learn/sales/advanced" /> 
  },
  { 
    path: 'learn/sales-mastery', 
    element: <RedirectWithParams to="/learn/sales/mastery" /> 
  },
];
