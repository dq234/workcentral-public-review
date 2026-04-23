/**
 * Role-Based Routing Hook
 * 
 * SECURITY: All routing decisions from DB entitlements ONLY.
 * NO email-domain logic allowed.
 */

import { useAuth } from '@/hooks/useAuth';
import { useStaffEntitlements } from '@/hooks/useStaffEntitlements';
import { computeEffectiveEntitlements } from '@/lib/entitlements/effectiveEntitlements';
import { useNavigate } from 'react-router-dom';
import { useMemo } from 'react';

export const useRoleBasedRouting = () => {
  const { user, loading } = useAuth();
  const { 
    entitlements,
    loading: entitlementsLoading,
    canAccessPortal,
    canAccessDepartment,
    defaultPortal,
    allowedPortals,
    appRole,
    isSuperAdmin: checkIsSuperAdmin,
  } = useStaffEntitlements();
  const navigate = useNavigate();

  const effectiveEntitlements = useMemo(
    () => computeEffectiveEntitlements(entitlements),
    [entitlements]
  );

  const redirectToDashboard = () => {
    if (loading || entitlementsLoading) return;

    if (!user) {
      navigate('/auth');
      return;
    }

    console.log('🚀 useRoleBasedRouting: Redirecting to dashboard. App role:', appRole, 'Default portal:', defaultPortal);
    
    // SECURITY: Use DB entitlements only - no email domain checks
    navigate(defaultPortal);
  };

  const redirectToPreferredPortal = (preferredPortal?: string) => {
    if (loading || entitlementsLoading) return;

    if (!user) {
      navigate('/auth');
      return;
    }

    // Check if user can access preferred portal via DB entitlements
    if (preferredPortal && canAccessPortal(preferredPortal)) {
      navigate(preferredPortal);
    } else {
      navigate(defaultPortal);
    }
  };

  const canAccessRoute = (requiredRole: string): boolean => {
    if (!user || loading || entitlementsLoading) return false;
    
    const roleHierarchy: Record<string, number> = {
      'super_admin': 4,
      'admin': 3,
      'manager': 2,
      'member': 1,
      'trial': 0
    };

    const userRoleLevel = roleHierarchy[appRole as string] || 0;
    const requiredRoleLevel = roleHierarchy[requiredRole] || 0;

    return userRoleLevel >= requiredRoleLevel;
  };

  return {
    canAccessRoute,
    redirectToDashboard,
    redirectToPreferredPortal,
    currentUserRole: appRole,
    isSuperAdmin: checkIsSuperAdmin,
    isAdmin: appRole === 'admin',
    isLoading: loading || entitlementsLoading,
    availablePortals: allowedPortals,
    defaultPortal,
    // DB-driven access helpers
    canAccessPortal,
    canAccessDepartment,
  };
};
