/**
 * Effective Entitlements Helper
 * 
 * Canonical source for DB-driven access control.
 * NO email-domain logic allowed - all decisions from user_roles table.
 */

import { StaffEntitlements } from '@/hooks/useStaffEntitlements';

export interface EffectiveEntitlements {
  isSuperAdmin: boolean;
  isExecutive: boolean;
  isAdmin: boolean;
  isManager: boolean;
  allowedPortals: string[];
  internalTeamRole: string | null;
  appRole: string | null;
  allowedDepartments: string[];
  canAccessDepartment: (deptKey: string) => boolean;
  canAccessPortal: (portalKey: string) => boolean;
  getDefaultPortal: () => string;
}

/**
 * Compute effective entitlements from DB-fetched staff entitlements.
 * This is the ONLY source of truth for access decisions.
 */
export function computeEffectiveEntitlements(
  entitlements: StaffEntitlements | null | undefined
): EffectiveEntitlements {
  const isSuperAdmin = entitlements?.isSuperAdmin ?? false;
  const isExecutive = entitlements?.isExecutive ?? false;
  const appRole = entitlements?.appRole ?? null;
  const isAdmin = appRole === 'admin';
  const isManager = appRole === 'manager';

  const allowedPortals = entitlements?.allowedPortals ?? [];
  const internalTeamRole = entitlements?.internalTeamRole ?? null;
  const allowedDepartments = entitlements?.allowedDepartments ?? [];

  const canAccessDepartment = (deptKey: string): boolean => {
    if (isSuperAdmin || isExecutive) return true;
    return allowedDepartments.includes(deptKey);
  };

  const canAccessPortal = (portalKey: string): boolean => {
    // Normalize portal key
    const normalized = portalKey.split('/dashboard')[0].replace(/\/$/, '');
    
    // Super admins can access everything
    if (isSuperAdmin) return true;
    
    // Check if portal is in allowed list
    return allowedPortals.some(p => {
      const normalizedAllowed = p.split('/dashboard')[0].replace(/\/$/, '');
      return normalized === normalizedAllowed || 
             normalized.startsWith(normalizedAllowed + '/') ||
             normalizedAllowed.startsWith(normalized + '/');
    });
  };

  const getDefaultPortal = (): string => {
    if (isSuperAdmin) return '/super-admin/dashboard';
    if (isAdmin) return '/app/admin/dashboard';
    if (internalTeamRole || isExecutive) return '/internal';
    if (isManager) return '/internal';
    return '/app/dashboard';
  };

  return {
    isSuperAdmin,
    isExecutive,
    isAdmin,
    isManager,
    allowedPortals,
    internalTeamRole,
    appRole,
    allowedDepartments,
    canAccessDepartment,
    canAccessPortal,
    getDefaultPortal,
  };
}

/**
 * Portal configuration for routing
 */
export const PORTAL_CONFIG = {
  '/super-admin': {
    name: 'Super Admin',
    dashboard: '/super-admin/dashboard',
    requiredAccess: 'super_admin',
  },
  '/app/admin': {
    name: 'Admin',
    dashboard: '/app/admin/dashboard',
    requiredAccess: 'admin',
  },
  '/internal': {
    name: 'Internal',
    dashboard: '/internal',
    requiredAccess: 'internal',
  },
  '/app': {
    name: 'App',
    dashboard: '/app/dashboard',
    requiredAccess: 'app',
  },
} as const;
