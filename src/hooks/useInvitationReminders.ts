import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface ExpiringInvitation {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  position: string;
  expires_at: string;
  days_until_expiry: number;
}

export const useInvitationReminders = () => {
  const { user } = useAuth();

  const { data: expiringInvitations } = useQuery({
    queryKey: ['expiring-invitations'],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from('staff_invitations')
        .select('*')
        .eq('status', 'pending')
        .gte('expires_at', new Date().toISOString())
        .lte('expires_at', new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()) // Next 2 days
        .order('expires_at', { ascending: true });

      if (error) throw error;

      return data.map(invitation => ({
        ...invitation,
        days_until_expiry: Math.ceil(
          (new Date(invitation.expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
        )
      })) as ExpiringInvitation[];
    },
    enabled: !!user,
    refetchInterval: 60000 * 30, // Check every 30 minutes
  });

  // Send reminder notifications
  useEffect(() => {
    if (expiringInvitations && expiringInvitations.length > 0) {
      const urgentInvitations = expiringInvitations.filter(inv => inv.days_until_expiry <= 1);
      
      if (urgentInvitations.length > 0) {
        toast.warning(
          `${urgentInvitations.length} staff invitation(s) expiring soon!`,
          {
            description: 'Check the Team Management dashboard to resend invitations.',
            duration: 10000,
          }
        );
      }
    }
  }, [expiringInvitations]);

  const sendReminderEmail = async (invitationId: string) => {
    try {
      const { error } = await supabase.functions.invoke('send-invitation-reminder', {
        body: { invitationId }
      });

      if (error) throw error;
      
      toast.success('Reminder email sent successfully');
    } catch (error) {
      console.error('Error sending reminder:', error);
      toast.error('Failed to send reminder email');
    }
  };

  return {
    expiringInvitations: expiringInvitations || [],
    sendReminderEmail
  };
};