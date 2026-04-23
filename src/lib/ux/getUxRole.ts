/**
 * UX Role mapper — deterministic mapping from RBAC entitlements to UX role string.
 * Sources role from DB-backed entitlements only (useStaffEntitlements / useUnifiedRoleAccess).
 */

import type { UxRole } from '@/content/rolePromptMatrix';
import type { AppRole, InternalTeamRole } from '@/hooks/useStaffEntitlements';

interface UxRoleInput {
  appRole: AppRole | null;
  internalTeamRole: InternalTeamRole | null;
  isAuthenticated: boolean;
}

/**
 * Map RBAC inputs to a single UX role for prompt resolution.
 * Priority: super_admin > internal team > client_admin > client_user > prospect.
 */
export function getUxRole(input: UxRoleInput): UxRole {
  const { appRole, internalTeamRole, isAuthenticated } = input;

  if (!isAuthenticated || !appRole) return 'prospect_user';

  if (appRole === 'super_admin') return 'super_admin';

  // Internal team roles map directly
  if (internalTeamRole) {
    const teamMap: Partial<Record<InternalTeamRole, UxRole>> = {
      finance_team: 'finance_team',
      support_team: 'support_team',
      sales_team: 'sales_team',
      operations_team: 'internal_ops',
      hr_team: 'internal_ops',
      executive_team: 'super_admin',
      legal_team: 'internal_ops',
    };
    return teamMap[internalTeamRole] || 'internal_ops';
  }

  if (appRole === 'admin') return 'client_admin';

  // manager, member, staff, trial → client_user
  return 'client_user';
}
