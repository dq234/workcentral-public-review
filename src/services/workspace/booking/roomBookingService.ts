/**
 * @deprecated LEGACY KILL-SWITCH ACTIVE — P0B Billing Unification
 * All INSERT/UPDATE/DELETE to room_bookings removed.
 * Read-only methods redirect to resource_bookings (canonical SSOT).
 * All new code MUST use create_booking_atomic RPC and resource_bookings table.
 */

import { supabase } from '@/integrations/supabase/client';

export interface RoomBooking {
  id: string;
  user_id: string;
  room_id: string;
  room_type: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  num_attendees: number;
  special_requests?: string;
  booking_reference: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  total_amount: number;
  created_at: string;
  updated_at: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
}

/**
 * @deprecated WRITE KILL-SWITCH — use create_booking_atomic RPC instead.
 */
export const createRoomBooking = async (
  _bookingData: Omit<RoomBooking, 'id' | 'created_at' | 'updated_at' | 'booking_reference' | 'status'>
): Promise<RoomBooking | null> => {
  console.error('[KILL-SWITCH] createRoomBooking blocked — use create_booking_atomic RPC');
  throw new Error('This booking flow is deprecated. Please use /book or /app/bookings for new reservations.');
};

/**
 * Read-only — redirects to resource_bookings (SSOT)
 */
export const fetchUserRoomBookings = async (userId: string): Promise<RoomBooking[]> => {
  try {
    const { data, error } = await supabase
      .from('resource_bookings')
      .select('*')
      .eq('created_by', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching room bookings from SSOT:', error);
      return [];
    }

    return (data || []).map(booking => ({
      id: booking.id,
      user_id: booking.created_by || '',
      room_id: booking.resource_id || '',
      room_type: booking.duration_type || 'meeting_room',
      booking_date: booking.start_date || '',
      start_time: booking.start_time || '',
      end_time: booking.end_time || '',
      num_attendees: 1,
      booking_reference: booking.booking_reference || '',
      status: (booking.status as any) || 'pending',
      total_amount: booking.total_amount || 0,
      created_at: booking.created_at || new Date().toISOString(),
      updated_at: booking.updated_at || new Date().toISOString(),
    }));
  } catch (error) {
    console.error('Error in fetchUserRoomBookings:', error);
    return [];
  }
};

/**
 * @deprecated WRITE KILL-SWITCH — use resource_bookings status update instead.
 */
export const cancelRoomBooking = async (_bookingId: string): Promise<boolean> => {
  console.error('[KILL-SWITCH] cancelRoomBooking blocked — use resource_bookings status update');
  throw new Error('This flow is deprecated. Please use /app/bookings to manage reservations.');
};

/**
 * Read-only — redirects to resource_bookings (SSOT)
 */
export const getRoomBookingById = async (bookingId: string): Promise<RoomBooking | null> => {
  try {
    const { data, error } = await supabase
      .from('resource_bookings')
      .select('*')
      .eq('id', bookingId)
      .single();

    if (error) {
      console.error('Error fetching room booking from SSOT:', error);
      return null;
    }

    return {
      id: data.id,
      user_id: data.created_by || '',
      room_id: data.resource_id || '',
      room_type: data.duration_type || 'meeting_room',
      booking_date: data.start_date || '',
      start_time: data.start_time || '',
      end_time: data.end_time || '',
      num_attendees: 1,
      booking_reference: data.booking_reference || '',
      status: (data.status as any) || 'pending',
      total_amount: data.total_amount || 0,
      created_at: data.created_at || new Date().toISOString(),
      updated_at: data.updated_at || new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error in getRoomBookingById:', error);
    return null;
  }
};