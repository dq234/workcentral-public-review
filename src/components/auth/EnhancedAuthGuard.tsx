
import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { Navigate, useLocation } from 'react-router-dom';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

type LMSRole = 'learner' | 'instructor' | 'training_admin';

interface EnhancedAuthGuardProps {
  children: React.ReactNode;
  requiredRole?: LMSRole;
  requiredRoles?: LMSRole[];
  fallbackPath?: string;
  requireAuth?: boolean;
}

export const EnhancedAuthGuard: React.FC<EnhancedAuthGuardProps> = ({
  children,
  requiredRole,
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

  // Build complete required roles list
  const allRequiredRoles = requiredRole 
    ? [requiredRole, ...requiredRoles]
    : requiredRoles;

  if (allRequiredRoles.length > 0 && appRole) {
    const hasAccess = allRequiredRoles.some(role => {
      // Check if user has the exact role or higher permissions
      if (role === 'learner') return ['learner', 'instructor', 'training_admin', 'admin', 'super_admin'].includes(appRole);
      if (role === 'instructor') return ['instructor', 'training_admin', 'admin', 'super_admin'].includes(appRole);
      if (role === 'training_admin') return ['training_admin', 'admin', 'super_admin'].includes(appRole);
      return canAccessRoute(role as any);
    });
    
    if (!hasAccess) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center p-8 bg-red-50 rounded-lg border border-red-200">
            <h2 className="text-xl font-semibold text-red-800 mb-4">Access Denied</h2>
            <p className="text-red-600 mb-4">You don't have permission to access this page.</p>
            <p className="text-sm text-red-500">
              Required roles: {allRequiredRoles.join(', ')} | Your role: {appRole}
            </p>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
};
