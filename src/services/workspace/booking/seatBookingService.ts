/**
 * @deprecated LEGACY KILL-SWITCH ACTIVE — P0B Billing Unification
 * All INSERT/UPDATE/DELETE to seat_bookings removed.
 * Read-only methods redirect to coworking_access_orders (canonical SSOT).
 * All new code MUST use create_coworking_reservation_atomic RPC.
 */

import { supabase } from '@/integrations/supabase/client';

export interface SeatBooking {
  id: string;
  user_id: string;
  coworking_space_id: string;
  seat_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  duration_hours: number;
  seat_type: string;
  amenities: string[];
  booking_reference: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  total_amount: number;
  created_at: string;
  updated_at: string;
}

/**
 * @deprecated WRITE KILL-SWITCH — use create_coworking_reservation_atomic RPC instead.
 */
export const createSeatBooking = async (
  _bookingData: Omit<SeatBooking, 'id' | 'created_at' | 'updated_at' | 'booking_reference' | 'status'>
): Promise<SeatBooking | null> => {
  console.error('[KILL-SWITCH] createSeatBooking blocked — use create_coworking_reservation_atomic RPC');
  throw new Error('This booking flow is deprecated. Please use /services/coworking for new seat reservations.');
};

/**
 * Read-only — redirects to coworking_access_orders (SSOT)
 */
export const fetchUserSeatBookings = async (userId: string): Promise<SeatBooking[]> => {
  try {
    const { data, error } = await supabase
      .from('coworking_access_orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching seat bookings from SSOT:', error);
      return [];
    }

    return (data || []).map(order => ({
      id: order.id,
      user_id: order.user_id || '',
      coworking_space_id: order.location_id || '',
      seat_id: '',
      booking_date: order.start_at ? order.start_at.split('T')[0] : '',
      start_time: order.start_at || '',
      end_time: order.end_at || '',
      duration_hours: 0,
      seat_type: '',
      amenities: [],
      booking_reference: order.idempotency_key || '',
      status: (order.status as any) || 'pending',
      total_amount: order.amount_total || 0,
      created_at: order.created_at || new Date().toISOString(),
      updated_at: order.updated_at || new Date().toISOString(),
    }));
  } catch (error) {
    console.error('Error in fetchUserSeatBookings:', error);
    return [];
  }
};

/**
 * @deprecated WRITE KILL-SWITCH — use coworking_access_orders status update instead.
 */
export const cancelSeatBooking = async (_bookingId: string): Promise<boolean> => {
  console.error('[KILL-SWITCH] cancelSeatBooking blocked — use coworking_access_orders status update');
  throw new Error('This flow is deprecated. Please use /app/bookings to manage reservations.');
};

/**
 * Read-only — redirects to coworking_access_orders (SSOT)
 */
export const getSeatBookingById = async (bookingId: string): Promise<SeatBooking | null> => {
  try {
    const { data, error } = await supabase
      .from('coworking_access_orders')
      .select('*')
      .eq('id', bookingId)
      .single();

    if (error) {
      console.error('Error fetching seat booking from SSOT:', error);
      return null;
    }

    return {
      id: data.id,
      user_id: data.user_id || '',
      coworking_space_id: data.location_id || '',
      seat_id: '',
      booking_date: data.start_at ? data.start_at.split('T')[0] : '',
      start_time: data.start_at || '',
      end_time: data.end_at || '',
      duration_hours: 0,
      seat_type: '',
      amenities: [],
      booking_reference: data.idempotency_key || '',
      status: (data.status as any) || 'pending',
      total_amount: data.amount_total || 0,
      created_at: data.created_at || new Date().toISOString(),
      updated_at: data.updated_at || new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error in getSeatBookingById:', error);
    return null;
  }
};