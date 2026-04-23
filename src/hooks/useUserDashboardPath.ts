/**
 * User Dashboard Path Hook
 * 
 * SECURITY: Dashboard path from DB entitlements ONLY.
 * NO email-domain logic allowed.
 */

import { useStaffEntitlements } from '@/hooks/useStaffEntitlements';

/**
 * Hook to get the appropriate dashboard path based on DB entitlements.
 * Respects multi-tenancy by returning the correct portal path.
 */
export const useUserDashboardPath = (): string => {
  const { defaultPortal, loading } = useStaffEntitlements();
  
  if (loading) {
    return '/app/dashboard'; // Safe default while loading
  }
  
  // SECURITY: Return DB-driven default portal
  // No email domain checks - all from user_roles table
  return defaultPortal;
};

export default useUserDashboardPath;
