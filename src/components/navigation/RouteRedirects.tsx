import React from 'react';
import { Navigate } from 'react-router-dom';

interface RouteRedirectProps {
  from: string;
  to: string;
}

// Legacy route mappings for backward compatibility
export const legacyRouteMap: Record<string, string> = {
  // Individual department routes now redirect to hubs
  '/internal/monitoring': '/internal/core-operations',
  // NOTE: /internal/analytics is the canonical Revenue & Utilization Analytics page — NOT a redirect target
  
  '/internal/ai-operations': '/internal/intelligence-automation',
  '/internal/ai-whatsapp-assistant': '/internal/intelligence-automation',
  '/internal/workflows': '/internal/intelligence-automation',
  
  // '/internal/crm' is now canonical — no redirect needed
  '/internal/support': '/internal/team-operations',
  '/internal/finance': '/internal/team-operations',
  '/people': '/internal/team-operations',
  '/compliance': '/internal/team-operations',
  '/internal/recruitment': '/internal/team-operations',
  
  '/internal/projects': '/internal/project-collaboration',
  '/internal/collaboration': '/internal/project-collaboration',
  
  '/hq/lms': '/internal/learning-marketing',
  '/internal/marketing': '/internal/learning-marketing',
  
  '/internal/users': '/internal/executive-admin',
  '/internal/teams': '/internal/executive-admin'
};

export const RouteRedirect: React.FC<RouteRedirectProps> = ({ from, to }) => {
  return <Navigate to={to} replace />;
};

// Component for handling all legacy redirects
export const LegacyRouteHandler: React.FC = () => {
  const currentPath = window.location.pathname;
  const redirectTo = legacyRouteMap[currentPath];
  
  if (redirectTo) {
    return <Navigate to={redirectTo} replace />;
  }
  
  return null;
};