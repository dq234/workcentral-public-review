
import { supabase } from '@/integrations/supabase/client';
import { BookingConflict } from "./types";

export const checkHourlyBookingConflicts = async (
  spaceId: string, 
  date: Date, 
  startTime: string, 
  endTime: string
): Promise<BookingConflict> => {
  try {
    const dateStr = date.toISOString().split('T')[0];
    
    // Use the DB RPC for conflict checking (SSOT)
    const { data, error } = await supabase.rpc('check_booking_conflict', {
      p_resource_id: spaceId,
      p_date: dateStr,
      p_start_time: startTime,
      p_end_time: endTime,
    });

    if (error) {
      console.error('Error calling check_booking_conflict RPC:', error);
      return {
        hasConflict: true,
        conflictingBookings: [],
        message: 'Unable to verify availability. Please try again.'
      };
    }

    const result = data as unknown as { has_conflict: boolean; conflicting_booking?: { start_time: string; end_time: string; status: string } };
    if (result?.has_conflict) {
      const cb = result.conflicting_booking;
      return {
        hasConflict: true,
        conflictingBookings: cb ? [{
          id: '',
          customerName: 'Reserved',
          date: dateStr,
          startTime: cb.start_time || '',
          endTime: cb.end_time || ''
        }] : [],
        message: 'This slot has been taken. Please pick another time.'
      };
    }

    return { hasConflict: false, conflictingBookings: [] };
  } catch (err) {
    console.error('Error in hourly conflict check:', err);
    return {
      hasConflict: true,
      conflictingBookings: [],
      message: 'Unable to verify availability. Please try again.'
    };
  }
};
