import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface CustomerUser {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  created_at: string;
  avatar_url?: string;
  phone_number?: string;
  workspace_id?: string;
  workspace_name?: string;
  workspace_slug?: string;
  organization_role?: string;
  last_login?: string;
  is_verified?: boolean;
  status: 'active' | 'inactive' | 'suspended';
}

export interface CustomerUserStats {
  total_users: number;
  active_users: number;
  verified_users: number;
  new_users_this_week: number;
  workspace_distribution: Record<string, number>;
}

export const useCustomerUsers = () => {
  return useQuery({
    queryKey: ['customer-users'],
    queryFn: async (): Promise<CustomerUser[]> => {
      try {
        // Get all profiles (excluding WorkCentral staff with internal_team_role)
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('*');

        if (profilesError) {
          console.error('Profiles error:', profilesError);
          throw profilesError;
        }

        if (!profiles || profiles.length === 0) {
          return [];
        }

        // Get user roles to exclude internal staff
        const { data: internalStaffRoles, error: rolesError } = await supabase
          .from('user_roles')
          .select('user_id')
          .not('internal_team_role', 'is', null)
          .eq('is_active', true);

        if (rolesError) {
          console.error('Roles error:', rolesError);
        }

        // Get workspace membership information
        const { data: workspaceMembers, error: workspaceError } = await supabase
          .from('workspace_members')
          .select(`
            user_id,
            role,
            workspace_id,
            workspaces!inner(name, slug)
          `);

        if (workspaceError) {
          console.error('Workspace error:', workspaceError);
        }

        // Create sets for filtering
        const internalStaffIds = new Set(internalStaffRoles?.map(r => r.user_id) || []);
        
        // Create workspace map
        const workspaceMap = new Map();
        workspaceMembers?.forEach(member => {
          workspaceMap.set(member.user_id, {
            workspace_id: member.workspace_id,
            workspace_name: member.workspaces?.name,
            workspace_slug: member.workspaces?.slug,
            organization_role: member.role
          });
        });

        // Filter out internal staff and map data
        const customerUsers: CustomerUser[] = profiles
          .filter(profile => !internalStaffIds.has(profile.id))
          .map(profile => {
            const workspaceInfo = workspaceMap.get(profile.id);
            
            return {
              id: profile.id,
              email: profile.email || `user-${profile.id.slice(0, 8)}@customer.com`,
              first_name: profile.first_name,
              last_name: profile.last_name,
              created_at: profile.created_at || new Date().toISOString(),
              avatar_url: profile.avatar_url,
              phone_number: profile.phone_number,
              workspace_id: workspaceInfo?.workspace_id,
              workspace_name: workspaceInfo?.workspace_name || 'No Organization',
              workspace_slug: workspaceInfo?.workspace_slug,
              organization_role: workspaceInfo?.organization_role || 'member',
              last_login: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(), // Mock data
              is_verified: profile.email_verified || Math.random() > 0.2, // Mock verification status
              status: 'active' as const // Default to active
            };
          })
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

        return customerUsers;
      } catch (error) {
        console.error('Error fetching customer users:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
};

export const useCustomerUserStats = () => {
  return useQuery({
    queryKey: ['customer-user-stats'],
    queryFn: async (): Promise<CustomerUserStats> => {
      try {
        // Get all profiles (excluding WorkCentral staff with internal_team_role)
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, created_at, email_verified');

        // Get internal staff to exclude
        const { data: internalStaffRoles } = await supabase
          .from('user_roles')
          .select('user_id')
          .not('internal_team_role', 'is', null)
          .eq('is_active', true);

        // Get workspace members for distribution
        const { data: workspaceMembers } = await supabase
          .from('workspace_members')
          .select(`
            user_id,
            workspaces!inner(name)
          `);

        const internalStaffIds = new Set(internalStaffRoles?.map(r => r.user_id) || []);
        const customerProfiles = profiles?.filter(p => !internalStaffIds.has(p.id)) || [];

        const totalUsers = customerProfiles.length;
        const activeUsers = totalUsers; // Assuming all are active
        const verifiedUsers = customerProfiles.filter(p => p.email_verified).length;

        // Calculate new users this week
        const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const newUsersThisWeek = customerProfiles.filter(p => 
          new Date(p.created_at) > oneWeekAgo
        ).length;

        // Workspace distribution
        const workspaceDistribution: Record<string, number> = {};
        workspaceMembers?.forEach(member => {
          if (!internalStaffIds.has(member.user_id)) {
            const workspaceName = member.workspaces?.name || 'No Organization';
            workspaceDistribution[workspaceName] = (workspaceDistribution[workspaceName] || 0) + 1;
          }
        });

        return {
          total_users: totalUsers,
          active_users: activeUsers,
          verified_users: verifiedUsers,
          new_users_this_week: newUsersThisWeek,
          workspace_distribution: workspaceDistribution
        };
      } catch (error) {
        console.error('Error fetching customer user stats:', error);
        return {
          total_users: 0,
          active_users: 0,
          verified_users: 0,
          new_users_this_week: 0,
          workspace_distribution: {}
        };
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};