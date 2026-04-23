
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface CoworkingBooking {
  id: string;
  user_id: string;
  coworking_id: string;
  coworking_space_id?: string; // For compatibility
  booking_type: string;
  start_date: string;
  end_date: string;
  booking_reference: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  total_amount: number;
  created_at: string;
}

// Generate booking reference
const generateBookingReference = (): string => {
  return `COWORK-${crypto.randomUUID().substring(0, 8).toUpperCase()}`;
};

// Create a coworking booking
export const createCoworkingBooking = async (
  bookingData: Omit<CoworkingBooking, 'id' | 'booking_reference' | 'status' | 'created_at'>
): Promise<CoworkingBooking | null> => {
  try {
    const bookingReference = generateBookingReference();
    
    const { data, error } = await supabase
      .from('coworking_bookings')
      .insert({
        user_id: bookingData.user_id,
        coworking_id: bookingData.coworking_id || bookingData.coworking_space_id,
        booking_type: bookingData.booking_type,
        start_date: bookingData.start_date,
        end_date: bookingData.end_date,
        booking_reference: bookingReference,
        status: 'pending',
        total_amount: bookingData.total_amount
      })
      .select('*')
      .single();

    if (error) {
      console.error('Error creating coworking booking:', error);
      throw new Error(error.message);
    }

    // Transform the data to match our interface with fallbacks for missing properties
    const transformedData: CoworkingBooking = {
      ...data,
      coworking_id: (data as any).coworking_id,
      coworking_space_id: (data as any).coworking_id,
      created_at: (data as any).created_at || new Date().toISOString(),
      status: ((data as any).status as 'pending' | 'confirmed' | 'completed' | 'cancelled') || 'pending'
    };

    return transformedData;
  } catch (error) {
    console.error('Error in createCoworkingBooking:', error);
    return null;
  }
};

// Fetch user coworking bookings
export const fetchUserCoworkingBookings = async (userId: string): Promise<CoworkingBooking[]> => {
  try {
    const { data, error } = await supabase
      .from('coworking_bookings')
      .select('*')
      .eq('user_id', userId)
      .order('start_date', { ascending: false });

    if (error) {
      console.error('Error fetching coworking bookings:', error);
      throw new Error(error.message);
    }

    // Transform the data to match our interface with fallbacks for missing properties
    const transformedData: CoworkingBooking[] = (data || []).map(booking => ({
      ...booking,
      coworking_id: (booking as any).coworking_id,
      coworking_space_id: (booking as any).coworking_id,
      created_at: (booking as any).created_at || new Date().toISOString(),
      status: ((booking as any).status as 'pending' | 'confirmed' | 'completed' | 'cancelled') || 'pending'
    }));

    return transformedData;
  } catch (error) {
    console.error('Error in fetchUserCoworkingBookings:', error);
    return [];
  }
};

// Cancel a coworking booking
export const cancelCoworkingBooking = async (bookingId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('coworking_bookings')
      .update({ status: 'cancelled' })
      .eq('id', bookingId);

    if (error) {
      console.error('Error cancelling coworking booking:', error);
      toast.error(`Failed to cancel booking: ${error.message}`);
      return false;
    }

    toast.success('Coworking booking cancelled successfully');
    return true;
  } catch (error) {
    console.error('Error in cancelCoworkingBooking:', error);
    toast.error('Failed to cancel booking due to an unexpected error');
    return false;
  }
};
