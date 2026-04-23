import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useToast } from '@/hooks/use-toast';

export interface SupportTicket {
  id: string;
  workspace_id: string;
  user_id: string;
  ticket_number: string;
  subject: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'waiting_response' | 'resolved' | 'closed';
  category: 'general' | 'technical' | 'billing' | 'access' | 'other';
  created_at: string;
  updated_at: string;
  resolved_at?: string;
}

export interface CallbackRequest {
  id: string;
  workspace_id: string;
  user_id: string;
  phone_number: string;
  preferred_time?: string;
  reason?: string;
  status: 'pending' | 'scheduled' | 'completed' | 'cancelled';
  created_at: string;
}

export const useWorkspaceSupport = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch support tickets
  const { data: supportTickets, isLoading: ticketsLoading } = useQuery({
    queryKey: ['support-tickets', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];

      const { data, error } = await supabase
        .from('support_tickets')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        console.error('Error fetching support tickets:', error);
        throw error;
      }

      return data as SupportTicket[];
    },
    enabled: !!activeWorkspace?.id,
  });

  // Fetch callback requests
  const { data: callbackRequests, isLoading: callbacksLoading } = useQuery({
    queryKey: ['callback-requests', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];

      const { data, error } = await supabase
        .from('callback_requests')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) {
        console.error('Error fetching callback requests:', error);
        throw error;
      }

      return data as CallbackRequest[];
    },
    enabled: !!activeWorkspace?.id && !!user?.id,
  });

  // Create support ticket mutation
  const createTicketMutation = useMutation({
    mutationFn: async (ticketData: {
      subject: string;
      description: string;
      priority: string;
      category: string;
    }) => {
      if (!activeWorkspace?.id || !user?.id) {
        throw new Error('No active workspace or user');
      }

      // Generate ticket number
      const ticketNumber = `WC-${Date.now().toString().slice(-6)}`;

      const { data, error } = await supabase
        .from('support_tickets')
        .insert({
          ticket_number: ticketNumber,
          workspace_id: activeWorkspace.id,
          user_id: user.id,
          ...ticketData,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['support-tickets'] });
      toast({
        title: 'Support Ticket Created',
        description: `Ticket ${data.ticket_number} has been created successfully.`,
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Create Ticket',
        description: 'There was an error creating your support ticket.',
        variant: 'destructive',
      });
      console.error('Create ticket error:', error);
    },
  });

  // Request callback mutation
  const requestCallbackMutation = useMutation({
    mutationFn: async (callbackData: {
      phone_number: string;
      preferred_time?: string;
      reason?: string;
    }) => {
      if (!activeWorkspace?.id || !user?.id) {
        throw new Error('No active workspace or user');
      }

      const { data, error } = await supabase
        .from('callback_requests')
        .insert({
          workspace_id: activeWorkspace.id,
          user_id: user.id,
          ...callbackData,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['callback-requests'] });
      toast({
        title: 'Callback Requested',
        description: 'Your callback request has been submitted. We\'ll contact you soon.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Request Callback',
        description: 'There was an error submitting your callback request.',
        variant: 'destructive',
      });
      console.error('Request callback error:', error);
    },
  });

  const getActiveTickets = () => {
    return supportTickets?.filter(ticket => 
      ['open', 'in_progress', 'waiting_response'].includes(ticket.status)
    ) || [];
  };

  const getPendingCallbacks = () => {
    return callbackRequests?.filter(request => 
      request.status === 'pending'
    ) || [];
  };

  return {
    supportTickets: supportTickets || [],
    callbackRequests: callbackRequests || [],
    isLoading: ticketsLoading || callbacksLoading,
    createTicket: createTicketMutation.mutate,
    requestCallback: requestCallbackMutation.mutate,
    isCreatingTicket: createTicketMutation.isPending,
    isRequestingCallback: requestCallbackMutation.isPending,
    getActiveTickets,
    getPendingCallbacks,
  };
};