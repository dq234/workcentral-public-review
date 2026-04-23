/**
 * Internal Access Gate
 * 
 * SECURITY: All access decisions from DB entitlements ONLY.
 * NO email-domain logic allowed.
 */

import React, { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useStaffEntitlements } from '@/hooks/useStaffEntitlements';
import { computeEffectiveEntitlements } from '@/lib/entitlements/effectiveEntitlements';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { supabase } from '@/integrations/supabase/client';

interface InternalAccessGateProps {
  children: React.ReactNode;
  requiredRoles?: string[];
  moduleId?: string;
  moduleAction?: 'read' | 'write' | 'approve' | 'admin';
}

// Map routes to module keys for automatic module-based access control
// Uses pattern-based inference for ERP subroutes to prevent auth holes
const ROUTE_TO_MODULE_MAP: Record<string, string> = {
  '/internal/hr': 'hr.employees',
  '/internal/hr/leave': 'hr.leave',
  '/internal/hr/approvals': 'hr.approvals',
  '/internal/hr/offboarding': 'hr.offboarding',
  '/internal/hr/payroll': 'hr.payroll',
  '/internal/finance': 'finance.billing',
  '/internal/hub-operations': 'ops.hubs',
  '/internal/reception': 'ops.reception',
  '/internal/sales': 'sales.pipeline',
  '/internal/crm': 'sales.crm',
  '/internal/marketing': 'marketing.content',
  '/internal/legal': 'it.security',
  '/internal/recruitment': 'hr.employees',
};

/** Pattern-based module inference for ERP subroutes not in the exact map */
function inferModuleFromPath(pathname: string): string | null {
  // Check exact match first
  if (ROUTE_TO_MODULE_MAP[pathname]) return ROUTE_TO_MODULE_MAP[pathname];
  // Pattern-based inference for ERP modules
  if (pathname.startsWith('/internal/finance/')) return 'finance.billing';
  if (pathname.startsWith('/internal/sales/')) return 'sales.pipeline';
  if (pathname.startsWith('/internal/procurement/')) return 'finance.billing';
  if (pathname.startsWith('/internal/inventory/')) return 'sales.pipeline';
  if (pathname.startsWith('/internal/hr/')) return 'hr.employees';
  if (pathname.startsWith('/internal/marketing/')) return 'marketing.content';
  if (pathname.startsWith('/internal/hub-operations/')) return 'ops.hubs';
  if (pathname.startsWith('/internal/reception/')) return 'ops.reception';
  return null;
}

const InternalAccessGate: React.FC<InternalAccessGateProps> = ({ 
  children, 
  requiredRoles = [], 
  moduleId,
  moduleAction = 'read'
}) => {
  const { user, loading: authLoading } = useAuth();
  const { 
    entitlements,
    loading: entitlementsLoading,
    appRole,
    isSuperAdmin,
    canAccessPortal,
    canAccessDepartment,
    defaultPortal,
  } = useStaffEntitlements();
  const location = useLocation();
  const [hasTeamAccess, setHasTeamAccess] = useState<boolean | null>(null);
  const [hasModuleAccess, setHasModuleAccess] = useState<boolean | null>(null);

  const effectiveEntitlements = React.useMemo(
    () => computeEffectiveEntitlements(entitlements),
    [entitlements]
  );

  useEffect(() => {
    const checkAccess = async () => {
      if (!user) {
        setHasTeamAccess(false);
        setHasModuleAccess(false);
        return;
      }

      // SECURITY: Check internal portal access via DB entitlements ONLY
      // No email domain checks
      const hasInternalPortalAccess = canAccessPortal('/internal');
      
      // Special case: Allow access for reception and staff roles to reception modules
      const isReceptionRoute = location.pathname.includes('/reception');
      const hasReceptionAccess = appRole && ['reception', 'staff'].includes(appRole);
      
      if (!hasInternalPortalAccess && !(isReceptionRoute && hasReceptionAccess)) {
        setHasTeamAccess(false);
        setHasModuleAccess(false);
        return;
      }

      // Super_admin and admin always have full access
      if (isSuperAdmin || appRole === 'admin') {
        setHasTeamAccess(true);
        setHasModuleAccess(true);
        return;
      }

      // Determine module to check
      const effectiveModuleId = moduleId || inferModuleFromPath(location.pathname) || null;
      
      // If a specific module is required, check module access via RPC
      if (effectiveModuleId) {
        try {
          const { data: moduleAccessResult, error: moduleError } = await supabase.rpc('has_module_access', {
            p_user_id: user.id,
            p_module_key: effectiveModuleId,
            p_action: moduleAction
          });
          
          if (!moduleError && moduleAccessResult) {
            setHasTeamAccess(true);
            setHasModuleAccess(true);
            return;
          }
        } catch (err) {
          console.error('Error checking module access:', err);
        }
      }

      // If no specific team roles required, grant access
      if (requiredRoles.length === 0) {
        setHasTeamAccess(true);
        setHasModuleAccess(true);
        return;
      }

      // Check for specific team access or fallback to general admin access
      try {
        const teamAccessPromises = requiredRoles.map(async (role) => {
          if (['super_admin', 'admin', 'manager', 'staff', 'executive'].includes(role)) {
            return appRole === role || ['super_admin', 'admin'].includes(appRole || '');
          }
          
          try {
            const { data, error } = await supabase.rpc('has_internal_team_role', {
              user_id: user.id,
              team_role: role
            });
            return !error && data;
          } catch {
            return false;
          }
        });

        const teamAccessResults = await Promise.all(teamAccessPromises);
        const hasAccess = teamAccessResults.some(result => result);
        setHasTeamAccess(hasAccess);
        setHasModuleAccess(hasAccess);
      } catch {
        setHasTeamAccess(false);
        setHasModuleAccess(false);
      }
    };

    if (!authLoading && !entitlementsLoading) {
      checkAccess();
    }
  }, [user, appRole, requiredRoles, moduleId, moduleAction, authLoading, entitlementsLoading, location.pathname, canAccessPortal, isSuperAdmin]);

  if (authLoading || entitlementsLoading || hasTeamAccess === null) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner />
        <p className="ml-2">Verifying access...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (!hasTeamAccess || (moduleId && !hasModuleAccess)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <div className="text-center max-w-md">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
            <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-amber-100 rounded-full">
              <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.863-.833-2.634 0L4.168 15.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-amber-800 mb-2">
              Access Restricted
            </h3>
            <p className="text-amber-700 mb-4">
              You don't have permission to access this internal module. Please contact your administrator if you believe this is an error.
            </p>
            <p className="text-sm text-amber-600 mb-4">
              Current role: {appRole || 'No role assigned'}
              {moduleId && <span className="block mt-1">Required module: {moduleId}</span>}
            </p>
            <button 
              onClick={() => window.history.back()} 
              className="inline-flex items-center px-4 py-2 border border-amber-300 text-sm font-medium rounded-md text-amber-700 bg-amber-50 hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default InternalAccessGate;
