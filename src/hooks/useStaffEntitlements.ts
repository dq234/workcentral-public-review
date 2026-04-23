import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

export type AppRole = 'super_admin' | 'admin' | 'manager' | 'member' | 'trial' | 'staff';
export type InternalTeamRole = 'sales_team' | 'support_team' | 'finance_team' | 'hr_team' | 'legal_team' | 'executive_team' | 'operations_team';

export interface StaffEntitlements {
  userId: string;
  appRole: AppRole | null;
  internalTeamRole: InternalTeamRole | null;
  allowedPortals: string[];
  allowedDepartments: string[];
  isSuperAdmin: boolean;
  isExecutive: boolean;
  hasMultiPortalAccess: boolean;
}

// Map internal team role to department key
const TEAM_ROLE_TO_DEPARTMENT: Record<InternalTeamRole, string> = {
  'sales_team': 'sales',
  'support_team': 'support',
  'finance_team': 'finance',
  'hr_team': 'hr',
  'legal_team': 'legal',
  'executive_team': 'executive',
  'operations_team': 'operations',
};

// All departments for executive access
const ALL_DEPARTMENTS = ['sales', 'support', 'finance', 'hr', 'legal', 'executive', 'operations'];

export const useStaffEntitlements = () => {
  const { user, loading: authLoading, authReady } = useAuth();

  const { data: entitlements, isLoading, error, refetch } = useQuery({
    queryKey: ['staff-entitlements', user?.id],
    queryFn: async (): Promise<StaffEntitlements | null> => {
      if (!user?.id) return null;

      // Fetch app role from user_roles table - get all active roles to find highest priority
      const { data: roleDataArray, error: roleError } = await supabase
        .from('user_roles')
        .select('role, internal_team_role')
        .eq('user_id', user.id)
        .eq('is_active', true);

      if (roleError) {
        console.error('Error fetching staff entitlements:', roleError);
        throw roleError;
      }

      // Priority order for roles (highest first)
      const ROLE_PRIORITY: Record<string, number> = {
        'super_admin': 100,
        'admin': 80,
        'manager': 60,
        'staff': 40,
        'member': 20,
        'trial': 10,
      };

      // Find the highest priority role
      let roleData = roleDataArray?.[0] || null;
      if (roleDataArray && roleDataArray.length > 1) {
        roleData = roleDataArray.reduce((highest, current) => {
          const currentPriority = ROLE_PRIORITY[current.role] || 0;
          const highestPriority = ROLE_PRIORITY[highest.role] || 0;
          return currentPriority > highestPriority ? current : highest;
        }, roleDataArray[0]);
      }

      const appRole = (roleData?.role as AppRole) || 'trial';
      const internalTeamRole = roleData?.internal_team_role as InternalTeamRole | null;

      // Determine if super_admin
      const isSuperAdmin = appRole === 'super_admin';
      
      // Determine if executive
      const isExecutive = internalTeamRole === 'executive_team';

      // Calculate allowed departments based on role
      let allowedDepartments: string[] = [];
      
      if (isSuperAdmin || isExecutive) {
        // Super admins and executives can access all departments
        allowedDepartments = [...ALL_DEPARTMENTS];
      } else if (internalTeamRole) {
        // Staff can access their own department
        const dept = TEAM_ROLE_TO_DEPARTMENT[internalTeamRole];
        if (dept) {
          allowedDepartments = [dept];
        }
      }

      // Calculate allowed portals based on role
      let allowedPortals: string[] = [];
      
      if (isSuperAdmin) {
        allowedPortals = ['/super-admin', '/app/admin', '/internal', '/app'];
      } else if (appRole === 'admin') {
        allowedPortals = ['/app/admin', '/internal', '/app'];
      } else if (internalTeamRole) {
        // Internal staff only get internal portal
        allowedPortals = ['/internal'];
      } else if (appRole === 'manager') {
        allowedPortals = ['/internal', '/app'];
      } else {
        // Regular members only get app
        allowedPortals = ['/app'];
      }

      const hasMultiPortalAccess = allowedPortals.length > 1;

      return {
        userId: user.id,
        appRole,
        internalTeamRole,
        allowedPortals,
        allowedDepartments,
        isSuperAdmin,
        isExecutive,
        hasMultiPortalAccess,
      };
    },
    enabled: !!user?.id && authReady,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Check if user can access a specific department
  const canAccessDepartment = useCallback((departmentKey: string): boolean => {
    if (!entitlements) return false;
    
    // Super admins and executives can access all
    if (entitlements.isSuperAdmin || entitlements.isExecutive) {
      return true;
    }
    
    return entitlements.allowedDepartments.includes(departmentKey);
  }, [entitlements]);

  // Check if user can access a specific portal
  const canAccessPortal = useCallback((portal: string): boolean => {
    if (!entitlements) return false;
    
    // Normalize portal path
    const normalizedPortal = portal.split('/dashboard')[0];
    
    return entitlements.allowedPortals.some(p => 
      normalizedPortal === p || normalizedPortal.startsWith(p + '/')
    );
  }, [entitlements]);

  // Check if portal selector should be shown
  const shouldShowPortalSelector = useMemo(() => {
    if (!entitlements) return false;
    return entitlements.hasMultiPortalAccess;
  }, [entitlements]);

  // Get default portal for user
  const defaultPortal = useMemo(() => {
    if (!entitlements) return '/auth';
    
    if (entitlements.isSuperAdmin) {
      return '/super-admin/dashboard';
    }
    
    if (entitlements.appRole === 'admin') {
      return '/app/admin/dashboard';
    }
    
    if (entitlements.internalTeamRole) {
      return '/internal';
    }
    
    if (entitlements.appRole === 'manager') {
      return '/internal';
    }
    
    return '/app/dashboard';
  }, [entitlements]);

  return {
    entitlements,
    loading: authLoading || isLoading,
    error: error?.message || null,
    canAccessDepartment,
    canAccessPortal,
    shouldShowPortalSelector,
    defaultPortal,
    refetch,
    // Convenience accessors
    appRole: entitlements?.appRole || null,
    internalTeamRole: entitlements?.internalTeamRole || null,
    isSuperAdmin: entitlements?.isSuperAdmin || false,
    isExecutive: entitlements?.isExecutive || false,
    allowedDepartments: entitlements?.allowedDepartments || [],
    allowedPortals: entitlements?.allowedPortals || [],
  };
};
