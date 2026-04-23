/**
 * @deprecated Use workspace_resources (service_category='meeting_room') + resource_bookings instead.
 * This file is kept for backward compatibility with legacy UI components.
 * All new code MUST use the canonical SSOT tables.
 */

import { supabase } from '@/integrations/supabase/client';

export interface MeetingRoom {
  id: string;
  name: string;
  location: string;
  capacity: number;
  hourly_rate: number;
  amenities: string[];
  description?: string;
  images: string[];
  status: "available" | "maintenance" | "unavailable";
  created_at: string;
  updated_at: string;
}

export interface RoomBooking {
  id: string;
  room_id: string;
  user_id: string;
  booking_reference: string;
  start_time: string;
  end_time: string;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  special_requests?: string;
  workspace_id?: string;
  created_at: string;
  updated_at: string;
  room?: MeetingRoom;
}

export const meetingRoomsAPI = {
  async fetchMeetingRooms(): Promise<MeetingRoom[]> {
    const { data, error } = await supabase
      .from('meeting_rooms')
      .select('*')
      .eq('status', 'available')
      .order('room_name');

    if (error) throw error;
    
    // Map database fields to our interface
    return (data || []).map(room => ({
      id: room.id,
      name: room.room_name || 'Meeting Room',
      location: room.location_name || 'Office',
      capacity: room.capacity,
      hourly_rate: room.hourly_rate,
      amenities: room.amenities || [],
      description: room.description,
      images: room.images || [],
      status: room.status as "available" | "maintenance" | "unavailable",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));
  },

  /**
   * @deprecated WRITE KILL-SWITCH — use create_booking_atomic RPC instead.
   */
  async createBooking(_bookingData: Omit<RoomBooking, 'id' | 'created_at' | 'updated_at'>): Promise<RoomBooking> {
    console.error('[KILL-SWITCH] meetingRoomsAPI.createBooking blocked — use create_booking_atomic RPC');
    throw new Error('This booking flow is deprecated. Please use /book or /app/bookings for new reservations.');
  },

  async fetchBookings(userId: string): Promise<RoomBooking[]> {
    const { data, error } = await supabase
      .from('room_bookings')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    return (data || []).map(booking => ({
      id: booking.id,
      room_id: booking.room_id,
      user_id: booking.user_id,
      booking_reference: booking.booking_reference,
      start_time: booking.start_time,
      end_time: booking.end_time,
      total_amount: booking.total_amount,
      status: booking.status as RoomBooking['status'],
      customer_name: '',
      customer_email: '',
      customer_phone: '',
      special_requests: '',
      workspace_id: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));
  },

  /**
   * @deprecated WRITE KILL-SWITCH — use resource_bookings status update instead.
   */
  async updateBookingStatus(_bookingId: string, _status: RoomBooking['status']): Promise<void> {
    console.error('[KILL-SWITCH] meetingRoomsAPI.updateBookingStatus blocked — use resource_bookings');
    throw new Error('This flow is deprecated. Please use /app/bookings to manage reservations.');
  }
};
