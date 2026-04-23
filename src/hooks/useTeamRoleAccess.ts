import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '@/integrations/supabase/client';

export type TeamRole = 'sales_team' | 'support_team' | 'finance_team' | 'hr_team' | 'legal_team' | 'executive_team';
export type ModuleAccess = 'crm' | 'sales' | 'support' | 'finance' | 'hr' | 'legal' | 'executive';

export const useTeamRoleAccess = () => {
  const { user } = useAuth();
  const [teamRoles, setTeamRoles] = useState<TeamRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTeamRoles = useCallback(async () => {
    if (!user) {
      setTeamRoles([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase.rpc('get_user_team_roles', {
        target_user_id: user.id
      });

      if (error) {
        console.error('Error fetching team roles:', error);
        setError(error.message);
      } else {
        const roles = data?.map((item: any) => item.team_role).filter(Boolean) || [];
        setTeamRoles(roles);
        setError(null);
      }
    } catch (err) {
      console.error('Error in fetchTeamRoles:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchTeamRoles();
  }, [fetchTeamRoles]);

  const canAccessModule = useCallback(async (module: ModuleAccess): Promise<boolean> => {
    if (!user) return false;

    try {
      const { data, error } = await supabase.rpc('can_access_team_module', {
        p_user_id: user.id,
        p_module: module
      });

      if (error) {
        console.error('Error checking module access:', error);
        return false;
      }

      return data || false;
    } catch (err) {
      console.error('Error in canAccessModule:', err);
      return false;
    }
  }, [user]);

  const hasTeamRole = useCallback((role: TeamRole): boolean => {
    return teamRoles.includes(role);
  }, [teamRoles]);

  const hasAnyTeamRole = useCallback((roles: TeamRole[]): boolean => {
    return roles.some(role => teamRoles.includes(role));
  }, [teamRoles]);

  return {
    teamRoles,
    loading,
    error,
    canAccessModule,
    hasTeamRole,
    hasAnyTeamRole,
    refreshTeamRoles: fetchTeamRoles
  };
};