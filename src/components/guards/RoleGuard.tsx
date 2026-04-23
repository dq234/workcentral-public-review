/**
 * RoleGuard — blocks rendering unless the user has the required role.
 * Uses DB-backed role checks via useUnifiedRoleAccess.
 */
import React from 'react';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { Navigate } from 'react-router-dom';
import type { Database } from '@/integrations/supabase/types';

type AppRole = Database['public']['Enums']['app_role'];

interface RoleGuardProps {
  role: AppRole;
  children: React.ReactNode;
  fallbackPath?: string;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ role, children, fallbackPath = '/app' }) => {
  const { hasRole, loading } = useUnifiedRoleAccess();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!hasRole(role)) {
    return <Navigate to={fallbackPath} replace />;
  }

  return <>{children}</>;
};

export default RoleGuard;
