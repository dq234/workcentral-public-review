
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useUnifiedRoleAccess, AppRole, InternalTeamRole, CompanyRole } from '@/hooks/useUnifiedRoleAccess';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { toast } from 'sonner';

interface AuthenticationGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requiredRole?: AppRole | InternalTeamRole | CompanyRole;
  requiredRoles?: (AppRole | InternalTeamRole | CompanyRole)[];
  redirectTo?: string;
  showError?: boolean;
}

export const AuthenticationGuard: React.FC<AuthenticationGuardProps> = ({
  children,
  requireAuth = true,
  requiredRole,
  requiredRoles = [],
  redirectTo = '/auth',
  showError = true
}) => {
  const { user, loading: authLoading } = useAuth();
  const { 
    appRole,
    loading: roleLoading, 
    hasRole, 
    hasAnyRole, 
    canAccessRoute, 
    defaultPortal 
  } = useUnifiedRoleAccess();
  const location = useLocation();

  console.log('🔐 AuthenticationGuard:', { 
    user: user?.email, 
    appRole, 
    requiredRole, 
    authLoading, 
    roleLoading,
    currentPath: location.pathname 
  });

  const loading = authLoading || roleLoading;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner />
        <p className="ml-2">Verifying access...</p>
      </div>
    );
  }

  // Check authentication requirement
  if (requireAuth && !user) {
    if (showError) {
      toast.error("Please sign in to access this page");
    }
    // Defer navigation to prevent conflicts with PortalRouter
    setTimeout(() => {
      console.log('🔄 AuthGuard redirecting to:', redirectTo);
    }, 0);
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Check specific role requirement
  if (requiredRole && !hasRole(requiredRole) && !canAccessRoute(requiredRole as any)) {
    if (showError) {
      toast.error("You don't have permission to access this page");
    }
    console.log(`🚫 Access denied. Required: ${requiredRole}, User has: ${appRole}, canAccessRoute: ${canAccessRoute(requiredRole as any)}`);
    // Defer navigation to prevent conflicts with PortalRouter
    setTimeout(() => {
      console.log('🔄 AuthGuard role redirect to:', redirectTo || defaultPortal);
    }, 0);
    return <Navigate to={redirectTo || defaultPortal} replace />;
  }

  // Check multiple roles requirement (user must have at least one)
  if (requiredRoles.length > 0 && !hasAnyRole(requiredRoles)) {
    if (showError) {
      toast.error("You don't have permission to access this page");
    }
    // Defer navigation to prevent conflicts with PortalRouter
    setTimeout(() => {
      console.log('🔄 AuthGuard multi-role redirect to:', redirectTo || defaultPortal);
    }, 0);
    return <Navigate to={redirectTo || defaultPortal} replace />;
  }

  return <>{children}</>;
};
