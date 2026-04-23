import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface InternalUser {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role: string;
  internal_team_role?: string;
  status: 'active' | 'inactive' | 'suspended';
  last_login?: string;
  created_at: string;
  avatar_url?: string;
  phone_number?: string;
  department?: string;
  workspace_id?: string;
  is_active: boolean;
}

export interface UserActivity {
  user_id: string;
  last_login: string;
  login_count: number;
  last_activity: string;
}

export interface UserStats {
  total_users: number;
  active_users: number;
  role_distribution: Record<string, number>;
  new_users_this_week: number;
  department_distribution: Record<string, number>;
}

export const useInternalUsers = () => {
  return useQuery({
    queryKey: ['internal-users'],
    queryFn: async (): Promise<InternalUser[]> => {
      try {
        // Get all profiles with user roles
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('*');

        if (profilesError) {
          console.error('Profiles error:', profilesError);
          throw profilesError;
        }

        // Get all user roles
        const { data: userRoles, error: rolesError } = await supabase
          .from('user_roles')
          .select('*')
          .eq('is_active', true);

        if (rolesError) {
          console.error('Roles error:', rolesError);
          throw rolesError;
        }

        // Get workspace members for additional context
        const { data: workspaceMembers, error: workspaceError } = await supabase
          .from('workspace_members')
          .select('user_id, workspace_id, role');

        if (workspaceError) {
          console.error('Workspace error:', workspaceError);
        }

        // Create a map of user roles
        const roleMap = new Map();
        userRoles?.forEach(role => {
          if (!roleMap.has(role.user_id)) {
            roleMap.set(role.user_id, []);
          }
          roleMap.get(role.user_id).push(role);
        });

        // Create workspace map
        const workspaceMap = new Map();
        workspaceMembers?.forEach(member => {
          workspaceMap.set(member.user_id, member);
        });

        // Combine data
        const internalUsers: InternalUser[] = (profiles || []).map(profile => {
          const userRoleList = roleMap.get(profile.id) || [];
          const primaryRole = userRoleList.find(r => r.role !== 'trial') || userRoleList[0];
          const workspaceMember = workspaceMap.get(profile.id);

          // Determine department based on team role or default
          let department = 'General';
          if (primaryRole?.internal_team_role) {
            switch (primaryRole.internal_team_role) {
              case 'sales_team': department = 'Sales'; break;
              case 'support_team': department = 'Support'; break;
              case 'finance_team': department = 'Finance'; break;
              case 'hr_team': department = 'Human Resources'; break;
              case 'legal_team': department = 'Legal'; break;
              case 'executive_team': department = 'Executive'; break;
              default: department = 'Operations'; break;
            }
          } else if (primaryRole?.role === 'super_admin') {
            department = 'Executive';
          } else if (primaryRole?.role === 'admin') {
            department = 'Operations';
          }

          return {
            id: profile.id,
            email: profile.email || `user-${profile.id.slice(0, 8)}@workcentral.io`,
            first_name: profile.first_name,
            last_name: profile.last_name,
            role: primaryRole?.role || 'trial',
            internal_team_role: primaryRole?.internal_team_role,
            status: 'active', // Default to active, would need additional table for detailed status
            last_login: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(), // Mock data
            created_at: profile.created_at || new Date().toISOString(),
            avatar_url: profile.avatar_url,
            phone_number: profile.phone_number,
            department,
            workspace_id: workspaceMember?.workspace_id,
            is_active: !!primaryRole
          };
        });

        return internalUsers;
      } catch (error) {
        console.error('Error fetching internal users:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
};

export const useUserStats = () => {
  return useQuery({
    queryKey: ['user-stats'],
    queryFn: async (): Promise<UserStats> => {
      try {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('created_at');

        const { data: userRoles } = await supabase
          .from('user_roles')
          .select('role, internal_team_role, is_active')
          .eq('is_active', true);

        const totalUsers = profiles?.length || 0;
        const activeUsers = userRoles?.length || 0;

        // Calculate role distribution
        const roleDistribution: Record<string, number> = {};
        userRoles?.forEach(role => {
          roleDistribution[role.role] = (roleDistribution[role.role] || 0) + 1;
        });

        // Calculate department distribution
        const departmentDistribution: Record<string, number> = {};
        userRoles?.forEach(role => {
          let dept = 'General';
          if (role.internal_team_role) {
            switch (role.internal_team_role) {
              case 'sales_team': dept = 'Sales'; break;
              case 'support_team': dept = 'Support'; break;
              case 'finance_team': dept = 'Finance'; break;
              case 'hr_team': dept = 'HR'; break;
              case 'legal_team': dept = 'Legal'; break;
              case 'executive_team': dept = 'Executive'; break;
              default: dept = 'Operations'; break;
            }
          }
          departmentDistribution[dept] = (departmentDistribution[dept] || 0) + 1;
        });

        // Calculate new users this week
        const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const newUsersThisWeek = profiles?.filter(p => 
          new Date(p.created_at) > oneWeekAgo
        ).length || 0;

        return {
          total_users: totalUsers,
          active_users: activeUsers,
          role_distribution: roleDistribution,
          new_users_this_week: newUsersThisWeek,
          department_distribution: departmentDistribution
        };
      } catch (error) {
        console.error('Error fetching user stats:', error);
        return {
          total_users: 0,
          active_users: 0,
          role_distribution: {},
          new_users_this_week: 0,
          department_distribution: {}
        };
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useUserActivity = (userId: string) => {
  return useQuery({
    queryKey: ['user-activity', userId],
    queryFn: async (): Promise<UserActivity | null> => {
      try {
        // Mock activity data since we don't have detailed tracking yet
        return {
          user_id: userId,
          last_login: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString(),
          login_count: Math.floor(Math.random() * 100) + 10,
          last_activity: new Date(Date.now() - Math.random() * 60 * 60 * 1000).toISOString()
        };
      } catch (error) {
        console.error('Error fetching user activity:', error);
        return null;
      }
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};