import { useCallback, useMemo } from 'react';
import { useStaffEntitlements } from './useStaffEntitlements';
import { useAuth } from './useAuth';

export type InternalTeamRole = 'sales_team' | 'support_team' | 'finance_team' | 'hr_team' | 'legal_team' | 'executive_team' | 'operations_team';

export interface DepartmentInfo {
  id: string;
  name: string;
  route: string;
  icon: string;
  description: string;
  requiredRoles: InternalTeamRole[];
}

export const useDepartmentRouting = () => {
  const { user } = useAuth();
  const { 
    canAccessDepartment: checkDepartmentAccess, 
    isSuperAdmin, 
    isExecutive, 
    internalTeamRole,
    allowedDepartments 
  } = useStaffEntitlements();

  // Department configuration
  const departments: DepartmentInfo[] = useMemo(() => [
    {
      id: 'sales',
      name: 'Sales',
      route: '/internal/sales',
      icon: '💼',
      description: 'CRM, deals, and sales analytics',
      requiredRoles: ['sales_team', 'executive_team']
    },
    {
      id: 'support',
      name: 'Customer Support',
      route: '/internal/support',
      icon: '🎧',
      description: 'Support tickets, chat, and customer service',
      requiredRoles: ['support_team', 'executive_team']
    },
    {
      id: 'finance',
      name: 'Finance',
      route: '/internal/finance',
      icon: '💰',
      description: 'Invoicing, expenses, and financial reports',
      requiredRoles: ['finance_team', 'executive_team']
    },
    {
      id: 'hr',
      name: 'Human Resources',
      route: '/internal/hr',
      icon: '👥',
      description: 'Employee management, recruitment, and onboarding',
      requiredRoles: ['hr_team', 'executive_team']
    },
    {
      id: 'legal',
      name: 'Legal',
      route: '/internal/legal',
      icon: '⚖️',
      description: 'Contracts, compliance, and legal documentation',
      requiredRoles: ['legal_team', 'executive_team']
    },
    {
      id: 'executive',
      name: 'Executive',
      route: '/internal/executive',
      icon: '🏢',
      description: 'Strategic planning and company oversight',
      requiredRoles: ['executive_team']
    }
  ], []);

  // SECURITY: Map internal_team_role to department ID (using only valid enum values)
  const TEAM_ROLE_TO_DEPT: Record<string, string> = {
    'sales_team': 'sales',
    'support_team': 'support',
    'finance_team': 'finance',
    'hr_team': 'hr',
    'legal_team': 'legal',
    'executive_team': 'executive',
    'operations_team': 'operations',
  };

  // Get department based on DB-stored internal_team_role (NOT email domain)
  const getUserDepartment = useCallback((): DepartmentInfo | null => {
    if (!internalTeamRole) return null;

    const deptId = TEAM_ROLE_TO_DEPT[internalTeamRole];
    if (!deptId) return null;

    return departments.find(d => d.id === deptId) || null;
  }, [internalTeamRole, departments]);

  // Get default department route for user
  const getDefaultDepartmentRoute = useCallback((): string => {
    // Super admins can access general internal dashboard
    if (isSuperAdmin) {
      return '/internal';
    }

    // Executives can access executive dashboard
    if (isExecutive) {
      return '/internal/executive';
    }

    // Return specific department route based on DB role
    const department = getUserDepartment();
    return department?.route || '/internal';
  }, [getUserDepartment, isSuperAdmin, isExecutive]);

  // SECURITY: Check if user can access specific department - DB-driven only
  const canAccessDepartment = useCallback((departmentId: string): boolean => {
    // Super admins can access everything
    if (isSuperAdmin) {
      return true;
    }

    // Executives can access all departments
    if (isExecutive) {
      return true;
    }

    // Check against DB-stored allowed departments
    return allowedDepartments.includes(departmentId);
  }, [isSuperAdmin, isExecutive, allowedDepartments]);

  // Get accessible departments for current user (DB-driven)
  const getAccessibleDepartments = useCallback((): DepartmentInfo[] => {
    return departments.filter(dept => canAccessDepartment(dept.id));
  }, [departments, canAccessDepartment]);

  return {
    departments,
    getUserDepartment,
    getDefaultDepartmentRoute,
    canAccessDepartment,
    getAccessibleDepartments
  };
};