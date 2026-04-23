/**
 * RequireRole — wrapper that blocks rendering unless the user
 * meets or exceeds the required AppRole in the hierarchy.
 *
 * Uses DB-backed role checks via useUnifiedRoleAccess.
 */
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import type { AppRole } from '@/hooks/useUnifiedRoleAccess';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface RequireRoleProps {
  role: AppRole;
  children: React.ReactNode;
  fallbackPath?: string;
}

const RequireRole: React.FC<RequireRoleProps> = ({
  role,
  children,
  fallbackPath = '/app/dashboard',
}) => {
  const { hasRoleOrHigher, loading } = useUnifiedRoleAccess();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!hasRoleOrHigher(role)) {
    return <Navigate to={fallbackPath} replace />;
  }

  return <>{children}</>;
};

export default RequireRole;
