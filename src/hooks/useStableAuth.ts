import { useMemo } from 'react';
import { useAuth } from './useAuth';
import { useUnifiedRoleAccess } from './useUnifiedRoleAccess';

/**
 * Master coordination hook for stable auth and role state
 * Prevents race conditions by ensuring both auth and role are fully loaded
 */
export const useStableAuth = () => {
  const { user, loading: authLoading, authReady } = useAuth();
  const { 
    appRole, 
    loading: roleLoading, 
    isRoleLoaded, 
    isAuthStable,
    defaultPortal,
    canAccessPortal 
  } = useUnifiedRoleAccess();

  // System is fully ready when both auth and role are stable
  const isFullyReady = useMemo(() => {
    return authReady && isAuthStable && isRoleLoaded && !authLoading && !roleLoading;
  }, [authReady, isAuthStable, isRoleLoaded, authLoading, roleLoading]);

  // Safe to make routing decisions
  const canMakeRoutingDecisions = useMemo(() => {
    // For unauthenticated users, can route immediately when auth is ready
    if (!user && authReady && !authLoading) {
      return true;
    }
    
    // For authenticated users, need both auth and role to be stable
    return isFullyReady;
  }, [user, authReady, authLoading, isFullyReady]);

  const isAuthenticated = useMemo(() => {
    return !!user;
  }, [user]);

  return {
    user,
    appRole,
    isAuthenticated,
    isFullyReady,
    canMakeRoutingDecisions,
    authLoading,
    roleLoading,
    defaultPortal,
    canAccessPortal,
    // Debug info
    authReady,
    isAuthStable,
    isRoleLoaded
  };
};