
import { cancelRoomBooking } from './roomBookingService';
import { cancelCoworkingBooking } from './coworkingBookingService';
import { supabase } from '@/integrations/supabase/client';
import { restoreCoverage } from './voCredits';
import { toast } from 'sonner';

// Cancel a booking (generic function that routes to the specific one based on type)
export const cancelBooking = async (
  bookingType: 'room' | 'coworking',
  bookingId: string
): Promise<boolean> => {
  if (bookingType === 'room') {
    return cancelRoomBooking(bookingId);
  } else {
    return cancelCoworkingBooking(bookingId);
  }
};

/**
 * Cancel a resource_booking and restore credits if the booking was covered by plan.
 * This is the canonical cancellation path for resource_bookings.
 */
export const cancelResourceBooking = async (
  bookingId: string,
  actorId: string
): Promise<boolean> => {
  try {
    // 1. Check if booking was covered by plan before cancelling
    const { data: booking } = await supabase
      .from('resource_bookings')
      .select('id, status, covered_by_plan')
      .eq('id', bookingId)
      .maybeSingle();

    if (!booking) {
      toast.error('Booking not found');
      return false;
    }

    if (booking.status === 'cancelled') {
      toast.info('Booking is already cancelled');
      return false;
    }

    // 2. Update booking status to cancelled
    const { error } = await supabase
      .from('resource_bookings')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', bookingId);

    if (error) {
      console.error('Error cancelling resource booking:', error);
      toast.error('Failed to cancel booking');
      return false;
    }

    // 3. If covered by plan, restore credits
    if ((booking as any).covered_by_plan === true) {
      const restoreResult = await restoreCoverage({
        bookingId,
        actorId,
        reason: 'customer_cancellation',
      });

      if (restoreResult.ok) {
        toast.success(`Booking cancelled. ${restoreResult.restoredTotal} credit hour(s) restored.`);
      } else {
        toast.success('Booking cancelled.');
        console.warn('[voCredits] Credit restoration skipped:', restoreResult.reason);
      }
    } else {
      toast.success('Booking cancelled successfully.');
    }

    return true;
  } catch (error) {
    console.error('Error in cancelResourceBooking:', error);
    toast.error('Failed to cancel booking');
    return false;
  }
};
