
import { supabase } from '@/integrations/supabase/client';
import { BookingConflict } from "./types";

export const checkDailyBookingConflicts = async (
  spaceId: string, 
  date: Date, 
  duration: string
): Promise<BookingConflict> => {
  try {
    const startDateStr = date.toISOString().split('T')[0];
    
    // Calculate end date based on duration
    const endDate = new Date(date);
    switch (duration) {
      case 'daily':
        endDate.setDate(endDate.getDate() + 1);
        break;
      case 'weekly':
        endDate.setDate(endDate.getDate() + 7);
        break;
      case 'monthly':
        endDate.setMonth(endDate.getMonth() + 1);
        break;
      default:
        endDate.setDate(endDate.getDate() + 1);
    }
    const endDateStr = endDate.toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('resource_bookings')
      .select('id, guest_name, start_date, end_date, start_time, end_time, status')
      .eq('resource_id', spaceId)
      .not('status', 'in', '("cancelled","rejected")')
      .lte('start_date', endDateStr)
      .gte('end_date', startDateStr);

    if (error) {
      console.error('Error checking daily conflicts:', error);
      return {
        hasConflict: true,
        conflictingBookings: [],
        message: 'Unable to verify availability. Please try again.'
      };
    }

    if (data && data.length > 0) {
      return {
        hasConflict: true,
        conflictingBookings: data.map(b => ({
          id: b.id,
          customerName: b.guest_name || 'Reserved',
          date: b.start_date,
          startTime: b.start_time || '',
          endTime: b.end_time || ''
        })),
        message: 'This date range overlaps with an existing booking. Please select different dates.'
      };
    }

    return { hasConflict: false, conflictingBookings: [] };
  } catch (err) {
    console.error('Error in daily conflict check:', err);
    return {
      hasConflict: true,
      conflictingBookings: [],
      message: 'Unable to verify availability. Please try again.'
    };
  }
};
