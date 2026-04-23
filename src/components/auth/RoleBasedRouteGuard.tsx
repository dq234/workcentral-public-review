
import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { Navigate, useLocation } from 'react-router-dom';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

type AppRole = 'super_admin' | 'admin' | 'manager' | 'member' | 'trial';

interface RoleBasedRouteGuardProps {
  children: React.ReactNode;
  requiredRoles?: AppRole[];
  fallbackPath?: string;
  requireAuth?: boolean;
}

export const RoleBasedRouteGuard: React.FC<RoleBasedRouteGuardProps> = ({
  children,
  requiredRoles = [],
  fallbackPath = '/auth',
  requireAuth = true
}) => {
  const { user, loading: authLoading } = useAuth();
  const { appRole, loading: roleLoading, canAccessRoute } = useUnifiedRoleAccess();
  const location = useLocation();

  const loading = authLoading || roleLoading;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (requireAuth && !user) {
    return <Navigate to={fallbackPath} state={{ from: location }} replace />;
  }

  if (requiredRoles.length > 0 && appRole) {
    const hasAccess = requiredRoles.some(role => canAccessRoute(role as any));
    
    if (!hasAccess) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center p-8 bg-red-50 rounded-lg border border-red-200">
            <h2 className="text-xl font-semibold text-red-800 mb-4">Access Denied</h2>
            <p className="text-red-600 mb-4">You don't have permission to access this page.</p>
            <p className="text-sm text-red-500">
              Required roles: {requiredRoles.join(', ')} | Your role: {appRole}
            </p>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
};
