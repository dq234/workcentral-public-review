
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface AuthGuardProps {
  children: React.ReactNode;
  requiredRole?: string;
}

const AuthGuard: React.FC<AuthGuardProps> = ({ children, requiredRole = 'trial' }) => {
  const { appRole, loading, defaultPortal, canAccessRoute } = useUnifiedRoleAccess();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner />
        <p className="ml-2">Verifying access...</p>
      </div>
    );
  }

  // Super admins can access all portals, others need specific role checks
  const hasRequiredAccess = appRole === 'super_admin' 
    ? true
    : requiredRole === 'super_admin' 
      ? false
      : canAccessRoute(requiredRole as any);

  if (!hasRequiredAccess) {
    console.log(`AuthGuard: Access denied. Required: ${requiredRole}, User has: ${appRole}`);
    return <Navigate to={defaultPortal} state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default AuthGuard;
