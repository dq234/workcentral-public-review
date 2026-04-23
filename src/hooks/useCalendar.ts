import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface CalendarEvent {
  id: string;
  workspace_id: string;
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  all_day: boolean;
  location?: string;
  organizer_id?: string;
  attendees: string[];
  event_type: string;
  recurrence_rule?: string;
  status: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  organizer?: {
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  };
  attendee_profiles?: any[];
}

export interface CalendarEventInput {
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  all_day?: boolean;
  location?: string;
  attendees?: string[];
  event_type?: string;
  recurrence_rule?: string;
}

// Get calendar events for workspace
export const useCalendarEvents = (workspaceId?: string, startDate?: string, endDate?: string) => {
  return useQuery({
    queryKey: ['calendar-events', workspaceId, startDate, endDate],
    queryFn: async () => {
      if (!workspaceId) return [];

      let query = supabase
        .from('calendar_events')
        .select(`
          *,
          organizer:profiles!organizer_id(first_name, last_name, avatar_url)
        `)
        .eq('workspace_id', workspaceId)
        .eq('status', 'confirmed');

      if (startDate) {
        query = query.gte('start_time', startDate);
      }
      if (endDate) {
        query = query.lte('end_time', endDate);
      }

      const { data, error } = await query.order('start_time', { ascending: true });

      if (error) {
        console.error('Error fetching calendar events:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!workspaceId,
  });
};

// Get single calendar event
export const useCalendarEvent = (eventId?: string) => {
  return useQuery({
    queryKey: ['calendar-event', eventId],
    queryFn: async () => {
      if (!eventId) return null;

      const { data, error } = await supabase
        .from('calendar_events')
        .select(`
          *,
          organizer:profiles!organizer_id(first_name, last_name, avatar_url)
        `)
        .eq('id', eventId)
        .single();

      if (error) {
        console.error('Error fetching calendar event:', error);
        throw error;
      }

      return data;
    },
    enabled: !!eventId,
  });
};

// Create calendar event
export const useCreateCalendarEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      workspaceId, 
      event 
    }: { 
      workspaceId: string; 
      event: CalendarEventInput; 
    }) => {
      const { data: user } = await supabase.auth.getUser();
      
      const { data, error } = await supabase
        .from('calendar_events')
        .insert({
          ...event,
          workspace_id: workspaceId,
          organizer_id: user.user?.id,
          created_by: user.user?.id,
          status: 'confirmed',
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      toast.success('Event created successfully');
    },
    onError: (error) => {
      console.error('Error creating calendar event:', error);
      toast.error('Failed to create event');
    },
  });
};

// Update calendar event
export const useUpdateCalendarEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      eventId, 
      updates 
    }: { 
      eventId: string; 
      updates: Partial<CalendarEventInput>; 
    }) => {
      const { data, error } = await supabase
        .from('calendar_events')
        .update(updates)
        .eq('id', eventId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['calendar-event'] });
      toast.success('Event updated successfully');
    },
    onError: (error) => {
      console.error('Error updating calendar event:', error);
      toast.error('Failed to update event');
    },
  });
};

// Delete calendar event
export const useDeleteCalendarEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (eventId: string) => {
      const { error } = await supabase
        .from('calendar_events')
        .delete()
        .eq('id', eventId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      toast.success('Event deleted successfully');
    },
    onError: (error) => {
      console.error('Error deleting calendar event:', error);
      toast.error('Failed to delete event');
    },
  });
};

// Get events for today
export const useTodaysEvents = (workspaceId?: string) => {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString();

  return useCalendarEvents(workspaceId, startOfDay, endOfDay);
};

// Get upcoming events (next 7 days)
export const useUpcomingEvents = (workspaceId?: string) => {
  const today = new Date();
  const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  
  return useCalendarEvents(workspaceId, today.toISOString(), nextWeek.toISOString());
};

// Export alias for useCalendarEvents  
export const useCalendar = useCalendarEvents;

// Get available time slots for a date
export const useAvailableTimeSlots = (workspaceId?: string, date?: string) => {
  return useQuery({
    queryKey: ['available-time-slots', workspaceId, date],
    queryFn: async () => {
      if (!workspaceId || !date) return [];

      const startOfDay = new Date(date);
      const endOfDay = new Date(startOfDay);
      endOfDay.setDate(endOfDay.getDate() + 1);

      const { data: events, error } = await supabase
        .from('calendar_events')
        .select('start_time, end_time')
        .eq('workspace_id', workspaceId)
        .gte('start_time', startOfDay.toISOString())
        .lt('start_time', endOfDay.toISOString())
        .order('start_time');

      if (error) {
        console.error('Error fetching events for time slots:', error);
        throw error;
      }

      // Calculate available slots (simplified logic)
      const workingHours = Array.from({ length: 10 }, (_, i) => {
        const hour = 8 + i; // 8 AM to 6 PM
        return {
          start: `${hour.toString().padStart(2, '0')}:00`,
          end: `${(hour + 1).toString().padStart(2, '0')}:00`,
          available: !events?.some(event => {
            const eventStart = new Date(event.start_time);
            const eventHour = eventStart.getHours();
            return eventHour === hour;
          }),
        };
      });

      return workingHours;
    },
    enabled: !!workspaceId && !!date,
  });
};