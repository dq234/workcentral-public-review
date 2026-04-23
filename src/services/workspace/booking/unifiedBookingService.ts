
import { supabase } from '@/integrations/supabase/client';
import { UnifiedBookingRequest, UnifiedBookingResponse, BookingDuration } from '@/types/booking';
import { ServiceRegistry } from './serviceRegistry';
import { createBookingAtomic } from './atomicBookingService';

export class UnifiedBookingService {
  static async createBooking(request: UnifiedBookingRequest): Promise<UnifiedBookingResponse> {
    try {
      // Get service details
      const service = await ServiceRegistry.getServiceById(request.service_id);
      if (!service) {
        throw new Error('Service not found');
      }

      // Use canonical create_booking_atomic RPC for real DB insert
      const result = await createBookingAtomic({
        resource_id: request.service_id,
        start_date: request.start_date,
        end_date: request.end_date || request.start_date,
        start_time: request.start_time || null,
        end_time: request.end_time || null,
        duration_type: request.duration || 'hourly',
        duration_value: request.duration_value || 1,
        status: 'pending_payment',
        guest_name: request.contact_info.name || null,
        guest_email: request.contact_info.email || null,
        guest_phone: request.contact_info.phone || null,
        total_amount: request.total_amount || 0,
        notes: request.special_requests || request.event_title || null,
        covered_by_plan: false,
      });

      if (!result.success || !result.booking_id) {
        throw new Error(result.message || result.error || 'Failed to create booking');
      }

      // Fetch the created booking from DB to return real data
      const booking = await this.getBookingById(result.booking_id);
      if (!booking) {
        throw new Error('Booking created but could not be retrieved');
      }

      return booking;
    } catch (error) {
      console.error('Error creating booking:', error);
      throw error;
    }
  }

  static async getBookingById(bookingId: string): Promise<UnifiedBookingResponse | null> {
    try {
      const { data: b, error } = await supabase
        .from('resource_bookings')
        .select(`
          id, resource_id, start_date, end_date, start_time, end_time,
          duration_type, duration_value, status, guest_name, guest_email,
          guest_phone, total_amount, discount_amount, notes, booking_reference,
          payment_status, paid_at, invoice_id, covered_by_plan, created_at, updated_at,
          workspace_resources ( id, name, service_category, location_id )
        `)
        .eq('id', bookingId)
        .single();

      if (error || !b) return null;

      return this.formatBooking(b);
    } catch (error) {
      console.error('Error fetching booking:', error);
      return null;
    }
  }

  static async getUserBookings(userId: string): Promise<UnifiedBookingResponse[]> {
    try {
      // Get user email for guest booking reconciliation
      const { data: { user } } = await supabase.auth.getUser();
      const userEmail = user?.email;

      // Query SSOT: resource_bookings by created_by OR matching guest_email
      let query = supabase
        .from('resource_bookings')
        .select(`
          id, resource_id, start_date, end_date, start_time, end_time,
          duration_type, duration_value, status, guest_name, guest_email,
          guest_phone, total_amount, discount_amount, notes, booking_reference,
          payment_status, paid_at, invoice_id, covered_by_plan, created_at, updated_at,
          workspace_resources ( id, name, service_category, location_id )
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      // Use OR filter: created_by = userId OR (guest_email = userEmail AND created_by IS NULL)
      if (userEmail) {
        query = query.or(`created_by.eq.${userId},and(guest_email.eq.${userEmail},created_by.is.null)`);
      } else {
        query = query.eq('created_by', userId);
      }

      const { data: bookings, error } = await query;

      if (error) {
        console.error('Error fetching user bookings from resource_bookings:', error);
        return [];
      }

      if (!bookings || bookings.length === 0) return [];

      return bookings.map((b: any) => this.formatBooking(b));
    } catch (error) {
      console.error('Error fetching user bookings:', error);
      return [];
    }
  }

  private static formatBooking(b: any): UnifiedBookingResponse {
    const resource = b.workspace_resources;
    return {
      id: b.id,
      booking_reference: b.booking_reference || b.id.substring(0, 8).toUpperCase(),
      status: b.status,
      service: {
        id: resource?.id || b.resource_id,
        name: resource?.name || 'Unknown Resource',
        type: resource?.service_category || 'workspace',
        description: '',
        location: resource?.location_id || 'Unknown Location',
        location_id: resource?.location_id || '',
        capacity: 0,
        status: 'available',
        images: [],
      },
      booking_details: {
        service_id: b.resource_id,
        service_type: resource?.service_category || 'meeting-room',
        duration: b.duration_type || 'hourly',
        start_date: b.start_date,
        start_time: b.start_time,
        end_time: b.end_time,
        attendees: 1,
        contact_info: {
          name: b.guest_name || '',
          email: b.guest_email || '',
          phone: b.guest_phone || '',
        },
        event_title: b.notes || '',
        total_amount: b.total_amount || 0,
      },
      payment_status: b.payment_status,
      paid_at: b.paid_at,
      invoice_id: b.invoice_id,
      created_at: b.created_at,
      updated_at: b.updated_at,
    };
  }

  static async updateBookingStatus(bookingId: string, status: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('resource_bookings')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', bookingId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error updating booking status:', error);
      return false;
    }
  }
}
