/**
 * SuperAdminGuard — explicit guard for super-admin surfaces.
 * Delegates to RoleGuard with role='super_admin'.
 */
import React from 'react';
import { RoleGuard } from './RoleGuard';

interface SuperAdminGuardProps {
  children: React.ReactNode;
}

export const SuperAdminGuard: React.FC<SuperAdminGuardProps> = ({ children }) => {
  return (
    <RoleGuard role="super_admin" fallbackPath="/app">
      {children}
    </RoleGuard>
  );
};

export default SuperAdminGuard;
