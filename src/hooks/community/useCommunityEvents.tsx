/**
 * Community Events Hooks - Real Supabase Implementation
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { communityEventsService, CommunityEvent, CreateCommunityEventData } from '@/services/workspace/community/communityEventsService';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useToast } from '@/hooks/use-toast';

export const useUpcomingEvents = (options?: { communityId?: string }) => {
  const { activeWorkspace } = useWorkspace();
  
  return useQuery({
    queryKey: ['community-events', 'upcoming', activeWorkspace?.id, options?.communityId],
    queryFn: () => communityEventsService.getUpcomingEvents({
      workspaceId: activeWorkspace?.id,
      communityId: options?.communityId,
    }),
    enabled: !!activeWorkspace?.id,
  });
};

export const useAllEvents = (options?: { communityId?: string; status?: string }) => {
  const { activeWorkspace } = useWorkspace();
  
  return useQuery({
    queryKey: ['community-events', 'all', activeWorkspace?.id, options?.communityId, options?.status],
    queryFn: () => communityEventsService.getAllEvents({
      workspaceId: activeWorkspace?.id,
      communityId: options?.communityId,
      status: options?.status,
    }),
    enabled: !!activeWorkspace?.id,
  });
};

export const useCommunityEvent = (eventId: string) => {
  return useQuery({
    queryKey: ['community-event', eventId],
    queryFn: () => communityEventsService.getEvent(eventId),
    enabled: !!eventId,
  });
};

export const useCreateCommunityEvent = () => {
  const queryClient = useQueryClient();
  const { activeWorkspace } = useWorkspace();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: Omit<CreateCommunityEventData, 'organizer_id' | 'workspace_id'>) =>
      communityEventsService.createEvent({
        ...data,
        organizer_id: user?.id!,
        workspace_id: activeWorkspace?.id,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-events'] });
      toast({
        title: 'Event created',
        description: 'Your event has been created successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to create event. Please try again.',
        variant: 'destructive',
      });
      console.error('Error creating event:', error);
    },
  });
};

export const useUpdateCommunityEvent = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ eventId, updates }: { eventId: string; updates: Partial<CommunityEvent> }) =>
      communityEventsService.updateEvent(eventId, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-events'] });
      toast({
        title: 'Event updated',
        description: 'Your event has been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to update event. Please try again.',
        variant: 'destructive',
      });
      console.error('Error updating event:', error);
    },
  });
};

export const useCancelCommunityEvent = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (eventId: string) => communityEventsService.cancelEvent(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-events'] });
      toast({
        title: 'Event cancelled',
        description: 'The event has been cancelled.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to cancel event. Please try again.',
        variant: 'destructive',
      });
      console.error('Error cancelling event:', error);
    },
  });
};

export const useRegisterForEvent = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (eventId: string) =>
      communityEventsService.registerForEvent(eventId, user?.id!, activeWorkspace?.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-events'] });
      queryClient.invalidateQueries({ queryKey: ['user-event-registrations'] });
      toast({
        title: 'Registered!',
        description: 'You have been registered for this event.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to register for event.',
        variant: 'destructive',
      });
      console.error('Error registering for event:', error);
    },
  });
};

export const useCancelEventRegistration = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (eventId: string) =>
      communityEventsService.cancelRegistration(eventId, user?.id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-events'] });
      queryClient.invalidateQueries({ queryKey: ['user-event-registrations'] });
      toast({
        title: 'Registration cancelled',
        description: 'Your registration has been cancelled.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to cancel registration. Please try again.',
        variant: 'destructive',
      });
      console.error('Error cancelling registration:', error);
    },
  });
};

export const useUserEventRegistrations = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['user-event-registrations', user?.id],
    queryFn: () => communityEventsService.getUserRegistrations(user?.id!),
    enabled: !!user?.id,
  });
};

export const useIsRegisteredForEvent = (eventId: string) => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['event-registration-check', eventId, user?.id],
    queryFn: () => communityEventsService.isUserRegistered(eventId, user?.id!),
    enabled: !!eventId && !!user?.id,
  });
};

export const useEventRegistrations = (eventId: string) => {
  return useQuery({
    queryKey: ['event-registrations', eventId],
    queryFn: () => communityEventsService.getEventRegistrations(eventId),
    enabled: !!eventId,
  });
};
