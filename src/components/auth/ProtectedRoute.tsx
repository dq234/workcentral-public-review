
import React from 'react';
import { AuthenticationGuard } from './AuthenticationGuard';
import { AppRole, InternalTeamRole, CompanyRole } from '@/hooks/useUnifiedRoleAccess';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: AppRole | InternalTeamRole | CompanyRole;
  requiredRoles?: (AppRole | InternalTeamRole | CompanyRole)[];
  redirectTo?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  requiredRoles,
  redirectTo
}) => {
  return (
    <AuthenticationGuard
      requireAuth={true}
      requiredRole={requiredRole}
      requiredRoles={requiredRoles}
      redirectTo={redirectTo}
      showError={true}
    >
      {children}
    </AuthenticationGuard>
  );
};
