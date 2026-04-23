import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface TeamMember {
  id: string;
  workspace_id: string;
  user_id: string;
  role: string;
  permissions: any[];
  joined_at: string;
  invited_by?: string;
  status: string;
  created_at: string;
  updated_at: string;
  // Joined data
  user?: {
    id: string;
    email: string;
    raw_user_meta_data?: any;
  };
  profile?: {
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  };
}

export interface TeamMemberInvite {
  email: string;
  role: string;
  permissions?: any[];
}

// Get team members for current workspace
export const useTeamMembers = (workspaceId?: string) => {
  return useQuery({
    queryKey: ['team-members', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];
      
      const { data, error } = await supabase
        .from('team_members')
        .select(`
          *,
          profiles!user_id(first_name, last_name, avatar_url, email, phone)
        `)
        .eq('workspace_id', workspaceId)
        .eq('status', 'active')
        .order('joined_at', { ascending: false });

      if (error) {
        console.error('Error fetching team members:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!workspaceId,
  });
};

// Invite team member
export const useInviteTeamMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      workspaceId, 
      invite 
    }: { 
      workspaceId: string; 
      invite: TeamMemberInvite; 
    }) => {
      // First check if user exists
      const { data: existingUsers } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('email', invite.email)
        .single();

        if (existingUsers) {
        // User exists, add them directly
          const { data, error } = await supabase
            .from('team_members')
            .insert({
              workspace_id: workspaceId,
              user_id: existingUsers.id,
            role: invite.role,
            permissions: invite.permissions || [],
            invited_by: (await supabase.auth.getUser()).data.user?.id,
          })
          .select()
          .single();

        if (error) throw error;
        return data;
      } else {
        // User doesn't exist, send invitation email
        // In a real app, you'd send an actual email invitation
        throw new Error('User not found. Email invitations not implemented yet.');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-members'] });
      toast.success('Team member invited successfully');
    },
    onError: (error) => {
      console.error('Error inviting team member:', error);
      toast.error('Failed to invite team member');
    },
  });
};

// Update team member role
export const useUpdateTeamMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      memberId, 
      updates 
    }: { 
      memberId: string; 
      updates: Partial<TeamMember>; 
    }) => {
      const { data, error } = await supabase
        .from('team_members')
        .update(updates)
        .eq('id', memberId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-members'] });
      toast.success('Team member updated successfully');
    },
    onError: (error) => {
      console.error('Error updating team member:', error);
      toast.error('Failed to update team member');
    },
  });
};

// Remove team member
export const useRemoveTeamMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (memberId: string) => {
      const { error } = await supabase
        .from('team_members')
        .update({ status: 'removed' })
        .eq('id', memberId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-members'] });
      toast.success('Team member removed successfully');
    },
    onError: (error) => {
      console.error('Error removing team member:', error);
      toast.error('Failed to remove team member');
    },
  });
};

// Export alias for useTeamMembers
export const useTeam = useTeamMembers;

// Get current user's workspace role
export const useCurrentUserWorkspaceRole = (workspaceId?: string) => {
  return useQuery({
    queryKey: ['current-user-workspace-role', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return null;

      const { data: user } = await supabase.auth.getUser();
      if (!user.user) return null;

      const { data, error } = await supabase
        .from('team_members')
        .select('role, permissions')
        .eq('workspace_id', workspaceId)
        .eq('user_id', user.user.id)
        .eq('status', 'active')
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching user workspace role:', error);
        throw error;
      }

      return data;
    },
    enabled: !!workspaceId,
  });
};