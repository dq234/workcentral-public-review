/**
 * Unified Role Access Hook
 * 
 * SECURITY: All access decisions from DB via useStaffEntitlements.
 * NO email-domain logic allowed.
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './useAuth';
import { useStaffEntitlements } from './useStaffEntitlements';
import { supabase } from '@/integrations/supabase/client';

export type AppRole = 'super_admin' | 'admin' | 'manager' | 'member' | 'trial';
export type InternalTeamRole = 'sales_team' | 'support_team' | 'finance_team' | 'hr_team' | 'legal_team' | 'executive_team' | 'operations_team';
export type CompanyRole = 'owner' | 'admin' | 'manager' | 'employee';

// Role cache to reduce database calls
const roleCache = new Map<string, { role: AppRole | null; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const useUnifiedRoleAccess = () => {
  const { user, loading: authLoading, authReady } = useAuth();
  const { 
    entitlements,
    loading: entitlementsLoading,
    isSuperAdmin: checkIsSuperAdmin,
    isExecutive: checkIsExecutive,
    canAccessPortal: checkCanAccessPortal,
    canAccessDepartment: checkCanAccessDepartment,
    defaultPortal: entitlementsDefaultPortal,
    allowedPortals: entitlementsAllowedPortals,
    appRole: entitlementsAppRole,
    internalTeamRole,
  } = useStaffEntitlements();
  
  const [appRole, setAppRole] = useState<AppRole | null>(null);
  const [roleLoading, setRoleLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRoleLoaded, setIsRoleLoaded] = useState(false);
  const [stableAuthUserId, setStableAuthUserId] = useState<string | null>(null);

  // Combined loading state
  const loading = useMemo(() => authLoading || roleLoading || entitlementsLoading, [authLoading, roleLoading, entitlementsLoading]);
  
  // Auth is stable when ready and not loading
  const isAuthStable = useMemo(() => {
    return authReady && !authLoading;
  }, [authReady, authLoading]);

  const fetchUserRole = useCallback(async () => {
    if (!user) {
      setAppRole(null);
      setRoleLoading(false);
      setIsRoleLoaded(true);
      return;
    }

    if (!authReady) {
      console.log('⏳ Waiting for auth to be ready before fetching role');
      return;
    }

    // Check cache first
    const cached = roleCache.get(user.id);
    if (cached && (Date.now() - cached.timestamp) < CACHE_DURATION) {
      console.log('🚀 Using cached role:', cached.role);
      setAppRole(cached.role);
      setRoleLoading(false);
      setIsRoleLoaded(true);
      return;
    }

    setRoleLoading(true);
    try {
      console.log('🔍 Fetching role for stable user:', user.id);
      
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Role fetch timeout')), 10000);
      });
      
      const rolePromise = supabase.rpc('get_user_role_optimized', {
        target_user_id: user.id
      });

      const { data, error } = await Promise.race([rolePromise, timeoutPromise]);

      if (error) {
        console.error('❌ Error fetching user role:', error);
        setError(error.message);
        setAppRole('trial');
      } else {
        const role = (data as AppRole) || 'trial';
        console.log('✅ User role fetched:', role);
        setAppRole(role);
        setError(null);
        roleCache.set(user.id, { role, timestamp: Date.now() });
      }
    } catch (error) {
      console.error('❌ Error in fetchUserRole:', error);
      if (error instanceof Error && error.message === 'Role fetch timeout') {
        setError('Role loading timed out');
      } else {
        setError(error instanceof Error ? error.message : 'Unknown error');
      }
      setAppRole('trial');
    } finally {
      setRoleLoading(false);
      setIsRoleLoaded(true);
    }
  }, [user, authReady]);

  useEffect(() => {
    if (user?.id !== stableAuthUserId) {
      if (stableAuthUserId) {
        console.log('🧹 User changed, clearing role cache');
        roleCache.delete(stableAuthUserId);
      }
      setStableAuthUserId(user?.id || null);
    }
  }, [user?.id, stableAuthUserId]);

  useEffect(() => {
    if (authReady && user) {
      fetchUserRole();
    } else if (authReady && !user) {
      setAppRole(null);
      setRoleLoading(false);
      setIsRoleLoaded(true);
    }
  }, [fetchUserRole, authReady, user]);

  // Role hierarchy for access control
  const roleHierarchy = useMemo(() => ({
    'super_admin': 5,
    'admin': 4,
    'manager': 3,
    'member': 2,
    'trial': 1
  }), []);

  const hasRole = useCallback((requiredRole: AppRole | InternalTeamRole | CompanyRole): boolean => {
    if (!appRole) return false;
    return appRole === requiredRole;
  }, [appRole]);

  const hasAnyRole = useCallback((requiredRoles: (AppRole | InternalTeamRole | CompanyRole)[]): boolean => {
    if (!appRole) return false;
    return requiredRoles.some(role => hasRole(role));
  }, [appRole, hasRole]);

  const canAccessRoute = useCallback((requiredRole: AppRole | InternalTeamRole, strict = false): boolean => {
    if (!appRole) return false;
    
    if (requiredRole in roleHierarchy) {
      const userLevel = roleHierarchy[appRole as keyof typeof roleHierarchy] || 0;
      const requiredLevel = roleHierarchy[requiredRole as keyof typeof roleHierarchy] || 0;
      return strict ? userLevel === requiredLevel : userLevel >= requiredLevel;
    }
    
    return appRole === requiredRole;
  }, [appRole, roleHierarchy]);

  /**
   * SECURITY: Portal access now uses DB entitlements ONLY.
   * No email-domain checks.
   */
  const canAccessPortal = useCallback((portal: string): boolean => {
    if (!appRole) return false;
    
    // Use DB-driven entitlements
    return checkCanAccessPortal(portal);
  }, [appRole, checkCanAccessPortal]);

  /**
   * SECURITY: Default portal from DB entitlements ONLY.
   * No email-domain checks.
   */
  const defaultPortal = useMemo(() => {
    if (!appRole) return '/auth';
    return entitlementsDefaultPortal;
  }, [appRole, entitlementsDefaultPortal]);

  /**
   * SECURITY: Available portals from DB entitlements ONLY.
   * No email-domain checks.
   */
  const availablePortals = useMemo(() => {
    if (!appRole) return [];
    return entitlementsAllowedPortals;
  }, [appRole, entitlementsAllowedPortals]);

  const hasRoleOrHigher = useCallback((requiredRole: AppRole): boolean => {
    if (!appRole) return false;
    const userLevel = roleHierarchy[appRole] || 0;
    const requiredLevel = roleHierarchy[requiredRole] || 0;
    return userLevel >= requiredLevel;
  }, [appRole, roleHierarchy]);

  const isSuperAdmin = useCallback((): boolean => {
    return appRole === 'super_admin';
  }, [appRole]);

  const isAdmin = useCallback((): boolean => {
    return appRole === 'admin';
  }, [appRole]);

  const isAdminOrOwner = useCallback((): boolean => {
    return appRole === 'admin' || appRole === 'super_admin';
  }, [appRole]);

  const refreshRole = useCallback(() => {
    console.log('🧹 Clearing unified role cache and refreshing...');
    if (user) {
      roleCache.delete(user.id);
      setRoleLoading(true);
      setIsRoleLoaded(false);
      fetchUserRole();
    }
  }, [user, fetchUserRole]);

  const clearCache = useCallback(() => {
    console.log('🧹 Clearing all role cache...');
    roleCache.clear();
    if (user) {
      setRoleLoading(true);
      setIsRoleLoaded(false);
      fetchUserRole();
    }
  }, [user, fetchUserRole]);

  return {
    appRole,
    loading,
    error,
    isRoleLoaded,
    isAuthStable,
    hasRole,
    hasAnyRole,
    canAccessRoute,
    canAccessPortal,
    defaultPortal,
    availablePortals,
    refreshRole,
    clearCache,
    hasRoleOrHigher,
    isSuperAdmin,
    isAdmin,
    isAdminOrOwner,
    // Backwards compatibility
    currentUserRole: appRole
  };
};
