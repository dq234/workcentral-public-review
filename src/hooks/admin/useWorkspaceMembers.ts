import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface WorkspaceMember {
  id: string;
  user_id: string;
  workspace_id: string;
  role: string;
  created_at: string;
  updated_at: string;
  profiles?: {
    first_name?: string;
    last_name?: string;
    email?: string;
  };
}

export const useWorkspaceMembers = (workspaceId?: string | null) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['workspace-members', workspaceId],
    queryFn: async () => {
      if (!workspaceId) throw new Error('Workspace ID required');

      const { data, error } = await supabase
        .from('workspace_members')
        .select(`
          id,
          user_id,
          workspace_id,
          role,
          created_at,
          updated_at,
          profiles:user_id (
            first_name,
            last_name,
            email
          )
        `)
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Normalize profiles from array to object
      return (data || []).map((m: any) => ({
        ...m,
        profiles: Array.isArray(m.profiles) ? m.profiles[0] : m.profiles,
      })) as WorkspaceMember[];
    },
    enabled: !!user && !!workspaceId,
    staleTime: 1000 * 60 * 5,
  });
};

export const useWorkspaceStats = (workspaceId?: string | null) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['workspace-stats', workspaceId],
    queryFn: async () => {
      if (!workspaceId) throw new Error('Workspace ID required');

      const { data: members, error } = await supabase
        .from('workspace_members')
        .select('role')
        .eq('workspace_id', workspaceId);

      if (error) throw error;

      const totalMembers = members?.length || 0;
      const adminCount = members?.filter(m => m.role === 'admin' || m.role === 'owner').length || 0;

      return {
        totalMembers,
        adminCount,
        pendingInvites: 0,
      };
    },
    enabled: !!user && !!workspaceId,
    staleTime: 1000 * 60 * 2,
  });
};
