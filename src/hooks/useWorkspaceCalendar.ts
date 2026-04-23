import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface CalendarEvent {
  id: string;
  workspace_id: string;
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  location?: string;
  event_type: 'meeting' | 'task' | 'reminder' | 'personal' | 'project';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'scheduled' | 'confirmed' | 'cancelled' | 'completed';
  is_recurring: boolean;
  recurrence_pattern: Record<string, any>;
  attendees: string[];
  created_by: string;
  created_at: string;
  updated_at: string;
}

export const useWorkspaceCalendar = (workspaceId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Get workspace events
  const { data: events = [], isLoading } = useQuery({
    queryKey: ['workspace-calendar-events', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];
      
      const { data, error } = await supabase
        .from('calendar_events')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('start_time', { ascending: true });

      if (error) throw error;
      return (data || []).map(event => ({
        ...event,
        priority: (event as any).priority || 'medium' as 'low' | 'medium' | 'high' | 'urgent',
        is_recurring: !!event.recurrence_rule,
        recurrence_pattern: event.recurrence_rule ? JSON.parse(event.recurrence_rule) : {}
      })) as CalendarEvent[];
    },
    enabled: !!workspaceId
  });

  // Get events for a specific date range
  const useEventsInRange = (startDate: string, endDate: string) => {
    return useQuery({
      queryKey: ['calendar-events-range', workspaceId, startDate, endDate],
      queryFn: async () => {
        if (!workspaceId) return [];
        
        const { data, error } = await supabase
          .from('calendar_events')
          .select('*')
          .eq('workspace_id', workspaceId)
          .gte('start_time', startDate)
          .lte('end_time', endDate)
          .order('start_time', { ascending: true });

        if (error) throw error;
        return (data || []).map(event => ({
          ...event,
          priority: (event as any).priority || 'medium' as 'low' | 'medium' | 'high' | 'urgent',
          is_recurring: !!event.recurrence_rule,
          recurrence_pattern: event.recurrence_rule ? JSON.parse(event.recurrence_rule) : {}
        })) as CalendarEvent[];
      },
      enabled: !!workspaceId && !!startDate && !!endDate
    });
  };

  // Create event
  const createEventMutation = useMutation({
    mutationFn: async (eventData: Omit<CalendarEvent, 'id' | 'created_at' | 'updated_at' | 'created_by'>) => {
      const { data, error } = await supabase
        .from('calendar_events')
        .insert({
          workspace_id: workspaceId,
          ...eventData,
          created_by: user?.id
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace-calendar-events'] });
      toast.success('Event created successfully');
    },
    onError: (error) => {
      console.error('Error creating event:', error);
      toast.error('Failed to create event');
    }
  });

  // Update event
  const updateEventMutation = useMutation({
    mutationFn: async ({ eventId, eventData }: { eventId: string; eventData: Partial<CalendarEvent> }) => {
      const { data, error } = await supabase
        .from('calendar_events')
        .update(eventData)
        .eq('id', eventId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace-calendar-events'] });
      toast.success('Event updated successfully');
    },
    onError: (error) => {
      console.error('Error updating event:', error);
      toast.error('Failed to update event');
    }
  });

  // Delete event
  const deleteEventMutation = useMutation({
    mutationFn: async (eventId: string) => {
      const { error } = await supabase
        .from('calendar_events')
        .delete()
        .eq('id', eventId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace-calendar-events'] });
      toast.success('Event deleted successfully');
    },
    onError: (error) => {
      console.error('Error deleting event:', error);
      toast.error('Failed to delete event');
    }
  });

  // Get today's events
  const getTodayEvents = () => {
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0)).toISOString();
    const endOfDay = new Date(today.setHours(23, 59, 59, 999)).toISOString();
    
    return events.filter(event => 
      event.start_time >= startOfDay && event.start_time <= endOfDay
    );
  };

  // Get upcoming events (next 7 days)
  const getUpcomingEvents = (days = 7) => {
    const now = new Date();
    const futureDate = new Date(now.getTime() + (days * 24 * 60 * 60 * 1000));
    
    return events.filter(event => 
      new Date(event.start_time) >= now && 
      new Date(event.start_time) <= futureDate
    );
  };

  return {
    events,
    isLoading,
    getTodayEvents,
    getUpcomingEvents,
    useEventsInRange,
    createEvent: createEventMutation.mutate,
    updateEvent: updateEventMutation.mutate,
    deleteEvent: deleteEventMutation.mutate,
    isCreatingEvent: createEventMutation.isPending,
    isUpdatingEvent: updateEventMutation.isPending,
    isDeletingEvent: deleteEventMutation.isPending
  };
};