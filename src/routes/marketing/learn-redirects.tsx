import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * Learn Route Redirects - Handles SEO-friendly 301-style redirects
 * Maps deprecated/duplicate routes to canonical routes
 * Preserves query parameters (UTM, etc.)
 */

// Redirect mapping: old path → new canonical path
const LEARN_REDIRECTS: Record<string, string> = {
  // Sales training duplicates
  '/learn/sales-fundamentals': '/learn/sales/fundamentals',
  '/learn/sales-advanced': '/learn/sales/advanced',
  '/learn/sales-mastery': '/learn/sales/mastery',
  
  // Legacy aliases (future-proofing)
  '/learn/training/sales': '/learn/sales',
  '/learn/courses/sales': '/learn/sales',
  '/recraft': '/learn',
  '/talent': '/learn',
};

interface LearnRedirectProps {
  children: React.ReactNode;
}

/**
 * Wrapper component that checks for redirects before rendering children
 * Use this around /learn routes in the router
 */
export const LearnRedirectHandler: React.FC<LearnRedirectProps> = ({ children }) => {
  const location = useLocation();
  const redirectTo = LEARN_REDIRECTS[location.pathname];
  
  if (redirectTo) {
    // Preserve query params for UTM tracking
    const queryString = location.search;
    return <Navigate to={`${redirectTo}${queryString}`} replace />;
  }
  
  return <>{children}</>;
};

/**
 * Individual redirect component for explicit route definitions
 */
export const LearnRedirect: React.FC<{ from: string; to: string }> = ({ to }) => {
  const location = useLocation();
  return <Navigate to={`${to}${location.search}`} replace />;
};

/**
 * Get all redirect routes for use in router configuration
 */
export const getLearnRedirectRoutes = () => {
  return Object.entries(LEARN_REDIRECTS).map(([from, to]) => ({
    path: from.replace('/learn/', ''),
    element: <LearnRedirect from={from} to={to} />
  }));
};

export default LearnRedirectHandler;
