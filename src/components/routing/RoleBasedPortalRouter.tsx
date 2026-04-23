/**
 * Role-Based Portal Router
 * 
 * SECURITY: Routes users based on DB entitlements ONLY.
 * NO email-domain logic - all access from useStaffEntitlements.
 */

import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useStaffEntitlements } from '@/hooks/useStaffEntitlements';
import { computeEffectiveEntitlements } from '@/lib/entitlements/effectiveEntitlements';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface RoleBasedPortalRouterProps {
  children: React.ReactNode;
}

// Portal prefixes that require authentication — everything else is public
const PROTECTED_PREFIXES = [
  '/app/',
  '/app/admin/',
  '/super-admin/',
  '/internal/',
  '/hq/',
  '/dashboard',
  '/student/',
  '/instructor/',
];

/**
 * Get target portal from DB entitlements ONLY.
 * No email domain checks.
 */
const getPortalFromEntitlements = (
  entitlements: ReturnType<typeof computeEffectiveEntitlements>
): string => {
  // Super admins go to super-admin dashboard
  if (entitlements.isSuperAdmin) {
    return '/super-admin/dashboard';
  }
  
  // Check allowed portals in priority order
  const portalPriority = ['/app/admin', '/internal', '/app'];
  
  for (const portal of portalPriority) {
    if (entitlements.canAccessPortal(portal)) {
      if (portal === '/app/admin') return '/app/admin/dashboard';
      if (portal === '/internal') return '/internal';
      if (portal === '/app') return '/app/dashboard';
    }
  }
  
  // Default based on role (fallback)
  return entitlements.getDefaultPortal();
};

export const RoleBasedPortalRouter: React.FC<RoleBasedPortalRouterProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const { entitlements, loading: entitlementsLoading } = useStaffEntitlements();

  const effectiveEntitlements = React.useMemo(
    () => computeEffectiveEntitlements(entitlements),
    [entitlements]
  );

  // Check if current route is protected (portal route) — everything else is public
  const isPublicRoute = React.useMemo(() => {
    const currentPath = location.pathname;
    return !PROTECTED_PREFIXES.some(prefix => currentPath.startsWith(prefix));
  }, [location.pathname]);

  // Check if user is in correct portal based on DB entitlements
  const isInCorrectPortal = React.useMemo(() => {
    if (!entitlements || isPublicRoute) return true;
    
    // Super admins can access any portal
    if (effectiveEntitlements.isSuperAdmin) return true;
    
    const currentPath = location.pathname;
    
    // Check portal access based on path prefix
    if (currentPath.startsWith('/super-admin')) {
      return effectiveEntitlements.canAccessPortal('/super-admin');
    }
    if (currentPath.startsWith('/app/admin')) {
      return effectiveEntitlements.canAccessPortal('/app/admin');
    }
    if (currentPath.startsWith('/internal')) {
      return effectiveEntitlements.canAccessPortal('/internal');
    }
    if (currentPath.startsWith('/app')) {
      return effectiveEntitlements.canAccessPortal('/app');
    }
    
    return true;
  }, [entitlements, effectiveEntitlements, location.pathname, isPublicRoute]);

  useEffect(() => {
    // Skip for public routes
    if (isPublicRoute) {
      console.log(`🌐 Public route detected: ${location.pathname} - skipping auth checks`);
      return;
    }
    
    // Wait for auth and entitlements to load
    if (authLoading || entitlementsLoading) {
      return;
    }

    // Redirect to auth if not authenticated
    if (!user) {
      console.log(`🔒 No user found, redirecting to auth from: ${location.pathname}`);
      navigate('/auth', { replace: true });
      return;
    }

    // Handle legacy /dashboard route
    if (location.pathname === '/dashboard') {
      const targetPortal = getPortalFromEntitlements(effectiveEntitlements);
      console.log(`🔄 Legacy dashboard redirect to ${targetPortal}`);
      navigate(targetPortal, { replace: true });
      return;
    }

    // Redirect to correct portal if not allowed in current one
    if (!isInCorrectPortal) {
      const targetPortal = getPortalFromEntitlements(effectiveEntitlements);
      console.log(`🔄 Redirecting to allowed portal: ${targetPortal} (DB entitlements only)`);
      navigate(targetPortal, { replace: true });
    }
  }, [isPublicRoute, authLoading, entitlementsLoading, user, effectiveEntitlements, isInCorrectPortal, navigate, location.pathname]);

  // Show loading for protected routes
  const shouldShowLoading = !isPublicRoute && (authLoading || (user && entitlementsLoading));
  
  // Add timeout to prevent infinite loading
  const [loadingTimeout, setLoadingTimeout] = React.useState(false);
  
  React.useEffect(() => {
    if (shouldShowLoading) {
      const timer = setTimeout(() => {
        console.warn('⚠️ Auth loading timeout - proceeding with fallback');
        setLoadingTimeout(true);
      }, 15000);
      
      return () => clearTimeout(timer);
    } else {
      setLoadingTimeout(false);
    }
  }, [shouldShowLoading]);

  if (shouldShowLoading && !loadingTimeout) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner />
        <p className="ml-2">Verifying authentication...</p>
      </div>
    );
  }

  return <>{children}</>;
};

export default RoleBasedPortalRouter;
