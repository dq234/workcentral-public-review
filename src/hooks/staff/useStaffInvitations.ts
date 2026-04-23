import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';

export interface StaffInvitation {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  position: string;
  department: string;
  start_date: string;
  salary?: number;
  manager_email?: string;
  phone?: string;
  address?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  app_role: string;
  internal_team_role?: string;
  workspace_id: string;
  invited_by: string;
  status: string;
  invitation_token: string;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

export const useStaffInvitations = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const queryClient = useQueryClient();

  const { 
    data: invitations = [], 
    isLoading,
    error 
  } = useQuery({
    queryKey: ['staff-invitations', activeWorkspace?.id],
    queryFn: async () => {
      if (!user || !activeWorkspace) return [];
      
      const { data, error } = await supabase
        .from('staff_invitations')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as StaffInvitation[];
    },
    enabled: !!user && !!activeWorkspace
  });

  const sendInvitation = useMutation({
    mutationFn: async (invitationData: any) => {
      if (!user || !activeWorkspace) {
        throw new Error('User or workspace not available');
      }

      const { data, error } = await supabase.functions.invoke('send-workcentral-staff-invitation', {
        body: {
          ...invitationData,
          workspaceId: activeWorkspace.id,
          invitedBy: user.id
        }
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-invitations'] });
      toast.success('WorkCentral staff invitation sent successfully!');
    },
    onError: (error: any) => {
      console.error('Error sending WorkCentral staff invitation:', error);
      toast.error(error.message || 'Failed to send WorkCentral staff invitation');
    }
  });

  const resendInvitation = useMutation({
    mutationFn: async (invitationId: string) => {
      const { error } = await supabase
        .from('staff_invitations')
        .update({ 
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', invitationId);

      if (error) throw error;

      // Re-send the WorkCentral invitation email
      const invitation = invitations.find(inv => inv.id === invitationId);
      if (invitation) {
        const { data, error: emailError } = await supabase.functions.invoke('send-workcentral-staff-invitation', {
          body: {
            email: invitation.email,
            firstName: invitation.first_name,
            lastName: invitation.last_name,
            position: invitation.position,
            department: invitation.department,
            startDate: invitation.start_date,
            salary: invitation.salary,
            managerEmail: invitation.manager_email,
            phone: invitation.phone,
            address: invitation.address,
            emergencyContactName: invitation.emergency_contact_name,
            emergencyContactPhone: invitation.emergency_contact_phone,
            appRole: invitation.app_role,
            internalTeamRole: invitation.internal_team_role,
            workspaceId: invitation.workspace_id,
            invitedBy: invitation.invited_by
          }
        });

        if (emailError) throw emailError;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-invitations'] });
      toast.success('WorkCentral invitation resent successfully!');
    },
    onError: (error: any) => {
      console.error('Error resending WorkCentral invitation:', error);
      toast.error('Failed to resend WorkCentral invitation');
    }
  });

  const cancelInvitation = useMutation({
    mutationFn: async (invitationId: string) => {
      const { error } = await supabase
        .from('staff_invitations')
        .update({ 
          status: 'cancelled',
          updated_at: new Date().toISOString()
        })
        .eq('id', invitationId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-invitations'] });
      toast.success('Invitation cancelled successfully!');
    },
    onError: (error: any) => {
      console.error('Error cancelling invitation:', error);
      toast.error('Failed to cancel invitation');
    }
  });

  const pendingInvitations = invitations.filter(inv => inv.status === 'pending');
  const expiredInvitations = invitations.filter(inv => 
    inv.status === 'pending' && new Date(inv.expires_at) < new Date()
  );
  const acceptedInvitations = invitations.filter(inv => inv.status === 'accepted');

  return {
    invitations,
    pendingInvitations,
    expiredInvitations,
    acceptedInvitations,
    isLoading,
    error,
    sendInvitation,
    resendInvitation,
    cancelInvitation
  };
};