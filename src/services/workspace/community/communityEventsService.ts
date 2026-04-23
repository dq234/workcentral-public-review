/**
 * Community Events Service - Real Supabase Implementation
 * Replaces the mock eventsService.ts for community events
 */

import { supabase } from '@/integrations/supabase/client';

export interface CommunityEvent {
  id: string;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string | null;
  location: string | null;
  event_type: string;
  max_attendees: number | null;
  current_attendees: number;
  registration_required: boolean;
  tags: string[];
  status: string;
  organizer_id: string | null;
  community_id: string | null;
  workspace_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface CommunityEventRegistration {
  id: string;
  event_id: string;
  user_id: string;
  workspace_id: string | null;
  registration_status: 'registered' | 'waitlisted' | 'cancelled' | 'attended' | 'no_show';
  registered_at: string;
  cancelled_at: string | null;
  attended_at: string | null;
  notes: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface CreateCommunityEventData {
  title: string;
  description?: string;
  start_time: string;
  end_time?: string;
  location?: string;
  event_type?: string;
  max_attendees?: number;
  registration_required?: boolean;
  tags?: string[];
  community_id?: string;
  workspace_id?: string;
  organizer_id: string;
}

class CommunityEventsService {
  /**
   * Get upcoming community events for a workspace or community
   */
  async getUpcomingEvents(options?: {
    workspaceId?: string;
    communityId?: string;
    limit?: number;
  }): Promise<CommunityEvent[]> {
    const { workspaceId, communityId, limit = 20 } = options || {};
    
    let query = supabase
      .from('community_events')
      .select('*')
      .gte('start_time', new Date().toISOString())
      .eq('status', 'active')
      .order('start_time', { ascending: true })
      .limit(limit);
    
    if (workspaceId) {
      query = query.eq('workspace_id', workspaceId);
    }
    
    if (communityId) {
      query = query.eq('community_id', communityId);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error('Error fetching upcoming events:', error);
      throw error;
    }
    
    return (data || []) as CommunityEvent[];
  }

  /**
   * Get all events (including past) for a workspace or community
   */
  async getAllEvents(options?: {
    workspaceId?: string;
    communityId?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<CommunityEvent[]> {
    const { workspaceId, communityId, status, limit = 50, offset = 0 } = options || {};
    
    let query = supabase
      .from('community_events')
      .select('*')
      .order('start_time', { ascending: false })
      .range(offset, offset + limit - 1);
    
    if (workspaceId) {
      query = query.eq('workspace_id', workspaceId);
    }
    
    if (communityId) {
      query = query.eq('community_id', communityId);
    }
    
    if (status) {
      query = query.eq('status', status);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error('Error fetching all events:', error);
      throw error;
    }
    
    return (data || []) as CommunityEvent[];
  }

  /**
   * Get a single event by ID
   */
  async getEvent(eventId: string): Promise<CommunityEvent | null> {
    const { data, error } = await supabase
      .from('community_events')
      .select('*')
      .eq('id', eventId)
      .maybeSingle();
    
    if (error) {
      console.error('Error fetching event:', error);
      throw error;
    }
    
    return data as CommunityEvent | null;
  }

  /**
   * Create a new community event
   */
  async createEvent(eventData: CreateCommunityEventData): Promise<CommunityEvent> {
    const insertData = {
      title: eventData.title,
      description: eventData.description || null,
      start_time: eventData.start_time,
      end_time: eventData.end_time || null,
      location: eventData.location || null,
      event_type: eventData.event_type || 'general',
      max_attendees: eventData.max_attendees || null,
      registration_required: eventData.registration_required ?? true,
      tags: eventData.tags || [],
      community_id: eventData.community_id || null,
      workspace_id: eventData.workspace_id || null,
      organizer_id: eventData.organizer_id,
      current_attendees: 0,
    };
    
    const { data, error } = await supabase
      .from('community_events')
      .insert(insertData)
      .select()
      .single();
    
    if (error) {
      console.error('Error creating event:', error);
      throw error;
    }
    
    return data as CommunityEvent;
  }

  /**
   * Update an existing event
   */
  async updateEvent(eventId: string, updates: Partial<CommunityEvent>): Promise<CommunityEvent> {
    // Create a clean update object without readonly/computed fields
    const cleanUpdates: Record<string, unknown> = {};
    
    if (updates.title !== undefined) cleanUpdates.title = updates.title;
    if (updates.description !== undefined) cleanUpdates.description = updates.description;
    if (updates.start_time !== undefined) cleanUpdates.start_time = updates.start_time;
    if (updates.end_time !== undefined) cleanUpdates.end_time = updates.end_time;
    if (updates.location !== undefined) cleanUpdates.location = updates.location;
    if (updates.event_type !== undefined) cleanUpdates.event_type = updates.event_type;
    if (updates.max_attendees !== undefined) cleanUpdates.max_attendees = updates.max_attendees;
    if (updates.registration_required !== undefined) cleanUpdates.registration_required = updates.registration_required;
    if (updates.tags !== undefined) cleanUpdates.tags = updates.tags;
    if (updates.status !== undefined) cleanUpdates.status = updates.status;
    
    const { data, error } = await supabase
      .from('community_events')
      .update(cleanUpdates)
      .eq('id', eventId)
      .select()
      .single();
    
    if (error) {
      console.error('Error updating event:', error);
      throw error;
    }
    
    return data as CommunityEvent;
  }

  /**
   * Delete/cancel an event
   */
  async cancelEvent(eventId: string): Promise<void> {
    const { error } = await supabase
      .from('community_events')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', eventId);
    
    if (error) {
      console.error('Error cancelling event:', error);
      throw error;
    }
  }

  /**
   * Register user for a community event
   */
  async registerForEvent(
    eventId: string, 
    userId: string,
    workspaceId?: string
  ): Promise<CommunityEventRegistration> {
    // First check if already registered
    const { data: existing } = await supabase
      .from('community_event_registrations')
      .select('id, registration_status')
      .eq('event_id', eventId)
      .eq('user_id', userId)
      .maybeSingle();
    
    if (existing && existing.registration_status !== 'cancelled') {
      throw new Error('Already registered for this event');
    }
    
    // If previously cancelled, update instead of insert
    if (existing) {
      const { data, error } = await supabase
        .from('community_event_registrations')
        .update({
          registration_status: 'registered',
          cancelled_at: null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select()
        .single();
      
      if (error) throw error;
      
      // Increment attendee count
      await this.updateAttendeeCount(eventId, 1);
      
      return data as CommunityEventRegistration;
    }
    
    // Create new registration
    const { data, error } = await supabase
      .from('community_event_registrations')
      .insert({
        event_id: eventId,
        user_id: userId,
        workspace_id: workspaceId,
        registration_status: 'registered',
      })
      .select()
      .single();
    
    if (error) {
      console.error('Error registering for event:', error);
      throw error;
    }
    
    // Increment attendee count
    await this.updateAttendeeCount(eventId, 1);
    
    return data as CommunityEventRegistration;
  }

  /**
   * Cancel user's event registration
   */
  async cancelRegistration(eventId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('community_event_registrations')
      .update({
        registration_status: 'cancelled',
        cancelled_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('event_id', eventId)
      .eq('user_id', userId);
    
    if (error) {
      console.error('Error cancelling registration:', error);
      throw error;
    }
    
    // Decrement attendee count
    await this.updateAttendeeCount(eventId, -1);
  }

  /**
   * Get user's registrations for community events
   */
  async getUserRegistrations(userId: string): Promise<(CommunityEventRegistration & { event: CommunityEvent })[]> {
    const { data, error } = await supabase
      .from('community_event_registrations')
      .select(`
        *,
        event:community_events(*)
      `)
      .eq('user_id', userId)
      .neq('registration_status', 'cancelled')
      .order('registered_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching user registrations:', error);
      throw error;
    }
    
    return (data || []) as (CommunityEventRegistration & { event: CommunityEvent })[];
  }

  /**
   * Check if user is registered for an event
   */
  async isUserRegistered(eventId: string, userId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('community_event_registrations')
      .select('id')
      .eq('event_id', eventId)
      .eq('user_id', userId)
      .neq('registration_status', 'cancelled')
      .maybeSingle();
    
    if (error) {
      console.error('Error checking registration:', error);
      return false;
    }
    
    return !!data;
  }

  /**
   * Get registrations for an event (for event organizers)
   */
  async getEventRegistrations(eventId: string): Promise<CommunityEventRegistration[]> {
    const { data, error } = await supabase
      .from('community_event_registrations')
      .select('*')
      .eq('event_id', eventId)
      .neq('registration_status', 'cancelled')
      .order('registered_at', { ascending: true });
    
    if (error) {
      console.error('Error fetching event registrations:', error);
      throw error;
    }
    
    return (data || []) as CommunityEventRegistration[];
  }

  /**
   * Update attendee count on event
   */
  private async updateAttendeeCount(eventId: string, delta: number): Promise<void> {
    const { data: event } = await supabase
      .from('community_events')
      .select('current_attendees')
      .eq('id', eventId)
      .single();
    
    if (event) {
      const newCount = Math.max(0, (event.current_attendees || 0) + delta);
      await supabase
        .from('community_events')
        .update({ current_attendees: newCount })
        .eq('id', eventId);
    }
  }
}

export const communityEventsService = new CommunityEventsService();
