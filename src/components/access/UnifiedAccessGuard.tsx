/**
 * Unified Access Guard
 * 
 * SECURITY: All access decisions from DB entitlements ONLY.
 * NO email-domain logic allowed.
 */

import React, { useRef, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useStaffEntitlements } from '@/hooks/useStaffEntitlements';
import { computeEffectiveEntitlements } from '@/lib/entitlements/effectiveEntitlements';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';

type AppRole = 'super_admin' | 'admin' | 'manager' | 'member' | 'trial';

interface UnifiedAccessGuardProps {
  children: React.ReactNode;
  requiredRole?: AppRole;
  requiredRoles?: AppRole[];
  fallbackPath?: string;
}

const UnifiedAccessGuard: React.FC<UnifiedAccessGuardProps> = ({ 
  children, 
  requiredRole,
  requiredRoles = [],
  fallbackPath
}) => {
  const { user, loading: authLoading } = useAuth();
  const { 
    entitlements,
    loading: entitlementsLoading, 
    appRole,
    isSuperAdmin,
    defaultPortal,
  } = useStaffEntitlements();
  const location = useLocation();
  
  const effectiveEntitlements = React.useMemo(
    () => computeEffectiveEntitlements(entitlements),
    [entitlements]
  );

  // Circuit breaker to prevent infinite redirects
  const redirectCountRef = useRef(0);
  const lastPathRef = useRef('');
  
  useEffect(() => {
    if (location.pathname !== lastPathRef.current) {
      redirectCountRef.current = 0;
      lastPathRef.current = location.pathname;
    }
  }, [location.pathname]);

  const loading = authLoading || entitlementsLoading;

  // Prevent infinite redirects
  if (redirectCountRef.current > 3) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center p-8 bg-red-50 rounded-lg border border-red-200">
          <h2 className="text-xl font-semibold text-red-800 mb-4">Access Error</h2>
          <p className="text-red-600">Unable to determine access permissions. Please refresh the page.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner />
        <p className="ml-2">Verifying access...</p>
      </div>
    );
  }

  // If no user is authenticated, redirect to auth
  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Check specific role requirements
  if (requiredRole) {
    const roleHierarchy: Record<string, number> = {
      'super_admin': 5,
      'admin': 4,
      'manager': 3,
      'member': 2,
      'trial': 1
    };
    
    const userLevel = roleHierarchy[appRole || 'trial'] || 0;
    const requiredLevel = roleHierarchy[requiredRole] || 0;
    const hasAccess = userLevel >= requiredLevel;
    
    if (!hasAccess) {
      redirectCountRef.current++;
      // SECURITY: Use DB-driven default portal, no email domain checks
      return <Navigate to={fallbackPath || defaultPortal} replace />;
    }
  }

  // Check multiple roles requirement (user must have at least one)
  if (requiredRoles.length > 0) {
    const hasAccess = requiredRoles.some(role => appRole === role);
    
    if (!hasAccess) {
      redirectCountRef.current++;
      // SECURITY: Use DB-driven default portal, no email domain checks
      return <Navigate to={fallbackPath || defaultPortal} replace />;
    }
  }

  // Access granted
  return <>{children}</>;
};

export default UnifiedAccessGuard;
