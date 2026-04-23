import { supabase } from '@/integrations/supabase/client';
import { UnifiedBookingResponse } from '@/types/booking';

interface BookingEmailData {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  bookingReference: string;
  serviceName: string;
  serviceType: string;
  location: string;
  bookingDate: string;
  startTime?: string;
  endTime?: string;
  attendees: number;
  totalAmount: number;
  status: string;
  specialRequests?: string;
}

export class EmailNotificationService {
  private static formatBookingForEmail(booking: UnifiedBookingResponse): BookingEmailData {
    const details = booking.booking_details;
    return {
      customerName: details.contact_info?.name || 'Valued Customer',
      customerEmail: details.contact_info?.email || '',
      customerPhone: details.contact_info?.phone,
      bookingReference: booking.booking_reference,
      serviceName: booking.service?.name || 'Service',
      serviceType: details.service_type || booking.service?.type || 'meeting-room',
      location: booking.service?.location || 'TBD',
      bookingDate: details.start_date,
      startTime: details.start_time,
      endTime: details.end_time,
      attendees: details.attendees || 1,
      totalAmount: details.total_amount || 0,
      status: booking.status,
      specialRequests: details.special_requests
    };
  }

  static async sendBookingConfirmation(booking: UnifiedBookingResponse): Promise<boolean> {
    try {
      console.log('Sending booking confirmation email for:', booking.booking_reference);
      
      const emailData = this.formatBookingForEmail(booking);
      
      if (!emailData.customerEmail) {
        console.warn('No customer email provided for booking confirmation');
        return false;
      }

      const { data, error } = await supabase.functions.invoke('send-booking-confirmation', {
        body: {
          emailData,
          templateType: 'booking_confirmation',
          notifyStaff: true,
          bookingId: booking.id
        }
      });

      if (error) {
        console.error('Error invoking send-booking-confirmation:', error);
        return false;
      }

      console.log('Booking confirmation email result:', data);
      return data?.success === true;
    } catch (error) {
      console.error('Error sending booking confirmation email:', error);
      return false;
    }
  }

  static async sendBookingReminder(booking: UnifiedBookingResponse): Promise<boolean> {
    try {
      const emailData = this.formatBookingForEmail(booking);
      if (!emailData.customerEmail) return false;

      const { data, error } = await supabase.functions.invoke('send-booking-confirmation', {
        body: {
          emailData,
          templateType: 'booking_reminder',
          notifyStaff: false,
          bookingId: booking.id
        }
      });

      if (error) {
        console.error('Error sending booking reminder:', error);
        return false;
      }

      return data?.success === true;
    } catch (error) {
      console.error('Error sending booking reminder email:', error);
      return false;
    }
  }

  static async sendBookingCancellation(booking: UnifiedBookingResponse): Promise<boolean> {
    try {
      const emailData = this.formatBookingForEmail(booking);
      emailData.status = 'cancelled';
      if (!emailData.customerEmail) return false;

      const { data, error } = await supabase.functions.invoke('send-booking-cancellation', {
        body: { emailData, bookingId: booking.id }
      });

      if (error) {
        console.error('Error sending booking cancellation:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error sending booking cancellation email:', error);
      return false;
    }
  }

  static async triggerReminderProcessing(): Promise<{ success: boolean; results?: any }> {
    try {
      const { data, error } = await supabase.functions.invoke('booking-reminder-processor', {
        body: { batchSize: 50 }
      });

      if (error) {
        console.error('Error invoking booking-reminder-processor:', error);
        return { success: false };
      }

      return { success: true, results: data };
    } catch (error) {
      console.error('Error triggering reminder processing:', error);
      return { success: false };
    }
  }
}
