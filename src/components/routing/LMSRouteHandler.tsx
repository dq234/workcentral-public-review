import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface LMSRouteHandlerProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  allowedRoles?: string[];
}

export const LMSRouteHandler: React.FC<LMSRouteHandlerProps> = ({
  children,
  requireAuth = false,
  allowedRoles = []
}) => {
  const { user, loading } = useAuth();
  const { currentUserRole, loading: roleLoading } = useUnifiedRoleAccess();

  if (loading || roleLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner />
        <p className="ml-2">Loading...</p>
      </div>
    );
  }

  // If auth is required but user is not logged in
  if (requireAuth && !user) {
    return <Navigate to="/auth?redirect=student" replace />;
  }

  // If specific roles are required, check access
  if (allowedRoles.length > 0 && !allowedRoles.includes(currentUserRole || '')) {
    return <Navigate to="/auth?error=insufficient_permissions" replace />;
  }

  return <>{children}</>;
};