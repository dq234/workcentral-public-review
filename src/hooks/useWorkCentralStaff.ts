import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface WorkCentralStaffMember {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role: string;
  internal_team_role: string;
  status: 'active' | 'inactive' | 'suspended';
  created_at: string;
  avatar_url?: string;
  phone_number?: string;
  department: string;
  granted_at?: string;
  granted_by?: string;
  is_active: boolean;
}

export interface WorkCentralStats {
  total_staff: number;
  active_staff: number;
  team_distribution: Record<string, number>;
  role_distribution: Record<string, number>;
  new_staff_this_week: number;
}

export const useWorkCentralStaff = () => {
  return useQuery({
    queryKey: ['workcentral-staff'],
    queryFn: async (): Promise<WorkCentralStaffMember[]> => {
      try {
        // Get staff members with internal team roles (WorkCentral employees only)
        const { data: staffRoles, error: rolesError } = await supabase
          .from('user_roles')
          .select(`
            user_id,
            role,
            internal_team_role,
            granted_at,
            granted_by,
            is_active
          `)
          .not('internal_team_role', 'is', null)
          .eq('is_active', true);

        if (rolesError) {
          console.error('Staff roles error:', rolesError);
          throw rolesError;
        }

        if (!staffRoles || staffRoles.length === 0) {
          return [];
        }

        // Get profiles for these staff members
        const staffUserIds = staffRoles.map(role => role.user_id);
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('*')
          .in('id', staffUserIds);

        if (profilesError) {
          console.error('Profiles error:', profilesError);
          throw profilesError;
        }

        // Combine data
        const staffMembers: WorkCentralStaffMember[] = staffRoles.map(roleData => {
          const profile = profiles?.find(p => p.id === roleData.user_id);
          
          // Map internal team role to department
          let department = 'Operations';
          switch (roleData.internal_team_role) {
            case 'sales_team': department = 'Sales'; break;
            case 'support_team': department = 'Support'; break;
            case 'finance_team': department = 'Finance'; break;
            case 'hr_team': department = 'Human Resources'; break;
            case 'legal_team': department = 'Legal'; break;
            case 'executive_team': department = 'Executive'; break;
            default: department = 'Operations'; break;
          }

          return {
            id: roleData.user_id,
            email: profile?.email || `staff-${roleData.user_id.slice(0, 8)}@workcentral.io`,
            first_name: profile?.first_name || 'Unknown',
            last_name: profile?.last_name || 'Staff',
            role: roleData.role,
            internal_team_role: roleData.internal_team_role,
            status: 'active', // Default to active for internal staff
            created_at: profile?.created_at || new Date().toISOString(),
            avatar_url: profile?.avatar_url,
            phone_number: profile?.phone_number,
            department,
            granted_at: roleData.granted_at,
            granted_by: roleData.granted_by,
            is_active: roleData.is_active
          };
        });

        return staffMembers.sort((a, b) => a.first_name.localeCompare(b.first_name));
      } catch (error) {
        console.error('Error fetching WorkCentral staff:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
};

export const useWorkCentralStats = () => {
  return useQuery({
    queryKey: ['workcentral-stats'],
    queryFn: async (): Promise<WorkCentralStats> => {
      try {
        // Get all staff roles with team assignments
        const { data: staffRoles } = await supabase
          .from('user_roles')
          .select('role, internal_team_role, granted_at')
          .not('internal_team_role', 'is', null)
          .eq('is_active', true);

        const totalStaff = staffRoles?.length || 0;
        const activeStaff = totalStaff; // All returned roles are active

        // Team distribution
        const teamDistribution: Record<string, number> = {};
        staffRoles?.forEach(role => {
          if (role.internal_team_role) {
            teamDistribution[role.internal_team_role] = (teamDistribution[role.internal_team_role] || 0) + 1;
          }
        });

        // Role distribution
        const roleDistribution: Record<string, number> = {};
        staffRoles?.forEach(role => {
          roleDistribution[role.role] = (roleDistribution[role.role] || 0) + 1;
        });

        // New staff this week
        const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const newStaffThisWeek = staffRoles?.filter(role => 
          role.granted_at && new Date(role.granted_at) > oneWeekAgo
        ).length || 0;

        return {
          total_staff: totalStaff,
          active_staff: activeStaff,
          team_distribution: teamDistribution,
          role_distribution: roleDistribution,
          new_staff_this_week: newStaffThisWeek
        };
      } catch (error) {
        console.error('Error fetching WorkCentral stats:', error);
        return {
          total_staff: 0,
          active_staff: 0,
          team_distribution: {},
          role_distribution: {},
          new_staff_this_week: 0
        };
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};