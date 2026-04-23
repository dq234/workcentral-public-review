import { supabase } from '@/integrations/supabase/client';

/**
 * Auto-create pre-registration when a meeting room is booked
 * This enables fast QR code check-in for booked visitors
 */
export interface BookingPreregistrationData {
  booking_id: string;
  person_profile_id: string;
  customer_name: string;
  customer_email?: string;
  customer_phone?: string;
  booking_date: string;
  booking_start_time: string;
  service_type: string;
  room_name?: string;
  workspace_id: string;
}

export const createPreregistrationFromBooking = async (
  bookingData: BookingPreregistrationData
): Promise<{ success: boolean; preregistration_id?: string; qr_code?: string; error?: string }> => {
  try {
    const [firstName, ...lastNameParts] = bookingData.customer_name.split(' ');
    const lastName = lastNameParts.join(' ') || '';

    // Create pre-registration using correct column names
    const { data: preregistration, error: preregError} = await supabase
      .from('visitor_preregistrations')
      .insert({
        first_name: firstName,
        last_name: lastName,
        email: bookingData.customer_email || '',
        phone: bookingData.customer_phone,
        company: '',
        purpose_of_visit: `${bookingData.service_type} Booking${bookingData.room_name ? `: ${bookingData.room_name}` : ''}`,
        host_email: '',
        visitor_type: 'business',
        visit_date: bookingData.booking_date,
        status: 'approved',
        additional_notes: `Auto-generated from booking #${bookingData.booking_id}`
      })
      .select('id, qr_code')
      .single();

    if (preregError) {
      console.error('Error creating pre-registration:', preregError);
      return { success: false, error: preregError.message };
    }

    console.log('Pre-registration created for booking:', {
      booking_id: bookingData.booking_id,
      preregistration_id: preregistration.id,
      qr_code: preregistration.qr_code
    });

    return {
      success: true,
      preregistration_id: preregistration.id,
      qr_code: preregistration.qr_code || undefined
    };
  } catch (error) {
    console.error('Error in createPreregistrationFromBooking:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

/**
 * Send booking confirmation with QR code for fast check-in
 */
export const sendBookingConfirmationWithQR = async (
  bookingData: BookingPreregistrationData & { 
    preregistration_id: string; 
    qr_code: string;
  }
): Promise<{ success: boolean; error?: string }> => {
  try {
    // Call edge function to send email with QR code
    const { data, error } = await supabase.functions.invoke('send-booking-confirmation', {
      body: {
        customer_name: bookingData.customer_name,
        customer_email: bookingData.customer_email,
        booking_date: bookingData.booking_date,
        booking_start_time: bookingData.booking_start_time,
        service_type: bookingData.service_type,
        room_name: bookingData.room_name,
        qr_code: bookingData.qr_code,
        preregistration_id: bookingData.preregistration_id
      }
    });

    if (error) {
      console.error('Error sending booking confirmation:', error);
      return { success: false, error: error.message };
    }

    console.log('Booking confirmation sent with QR code:', data);
    return { success: true };
  } catch (error) {
    console.error('Error in sendBookingConfirmationWithQR:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

/**
 * Handle complete meeting room booking flow with pre-registration
 */
export const handleMeetingRoomBooking = async (
  bookingData: BookingPreregistrationData
): Promise<{ success: boolean; preregistration_id?: string; qr_code?: string; error?: string }> => {
  try {
    // Step 1: Create pre-registration
    const preregResult = await createPreregistrationFromBooking(bookingData);

    if (!preregResult.success || !preregResult.preregistration_id || !preregResult.qr_code) {
      return preregResult;
    }

    // Step 2: Send confirmation email with QR code
    const emailResult = await sendBookingConfirmationWithQR({
      ...bookingData,
      preregistration_id: preregResult.preregistration_id,
      qr_code: preregResult.qr_code
    });

    if (!emailResult.success) {
      console.warn('Pre-registration created but email failed:', emailResult.error);
      // Don't fail the whole operation if email fails
    }

    return {
      success: true,
      preregistration_id: preregResult.preregistration_id,
      qr_code: preregResult.qr_code
    };
  } catch (error) {
    console.error('Error in handleMeetingRoomBooking:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};
