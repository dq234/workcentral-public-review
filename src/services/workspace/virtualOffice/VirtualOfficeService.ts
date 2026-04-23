
import { supabase } from '@/integrations/supabase/client';
import { VirtualOfficeService as VirtualOfficeServiceType, VirtualOfficeBookingRequest, VirtualOfficeBookingResponse } from '@/types/business-platform';

export class VirtualOfficeService {
  static async getAvailablePlans(): Promise<VirtualOfficeServiceType[]> {
    return [
      {
        id: 'virtual-office-basic',
        name: 'Virtual Office Basic',
        description: 'Professional business address with mail handling services',
        category: 'virtual-office',
        service_type: 'virtual-office',
        pricing: {
          base_price: 25000,
          currency: 'NGN',
          billing_period: 'monthly',
          setup_fee: 10000
        },
        features: [
          'Prestigious business address',
          'Mail receiving and forwarding',
          'Professional call answering',
          'Business registration support'
        ],
        location: {
          address: '123 Business District, Victoria Island',
          city: 'Lagos',
          state: 'Lagos',
          country: 'Nigeria',
          postal_code: '100001'
        },
        availability: {
          status: 'available'
        },
        status: 'active',
        plan_name: 'Basic Plan',
        plan_description: 'Essential virtual office services for small businesses',
        benefits: [
          'Professional business presence',
          'Cost-effective office solution',
          'Flexible mail management',
          'Enhanced business credibility'
        ],
        address_details: {
          street_address: '123 Business District',
          city: 'Lagos',
          state: 'Lagos',
          postal_code: '100001',
          country: 'Nigeria'
        },
        included_services: {
          mail_services: [
            'Mail receiving',
            'Mail forwarding',
            'Package handling',
            'Mail scanning (optional)'
          ],
          phone_services: [
            'Professional call answering',
            'Message taking',
            'Call forwarding'
          ],
          meeting_room_access: false
        }
      }
    ];
  }

  static async createBooking(request: VirtualOfficeBookingRequest): Promise<string> {
    try {
      const bookingData = {
        service_id: request.service_id,
        service_name: 'Virtual Office Service',
        service_type: 'virtual-office',
        booking_reference: `VO-${Date.now().toString().slice(-6)}`,
        start_date: request.booking_details.start_date,
        end_date: new Date(new Date(request.booking_details.start_date).getTime() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 year from start
        start_time: '09:00',
        end_time: '17:00',
        attendees: 1,
        base_amount: request.pricing_breakdown.base_price,
        total_amount: request.pricing_breakdown.total_amount,
        booking_duration: 'monthly',
        location_id: 'lagos-main',
        location_name: 'Lagos Main Office',
        contact_name: request.customer_info.name,
        contact_email: request.customer_info.email,
        contact_phone: request.customer_info.phone,
        booking_metadata: {
          customer_info: request.customer_info,
          booking_details: request.booking_details,
          pricing_breakdown: request.pricing_breakdown,
          plan_type: request.booking_details.plan_type,
          billing_cycle: request.booking_details.billing_cycle
        } as any,
        status: 'confirmed'
      };

      // Use canonical resource_bookings instead of legacy unified_bookings
      const { data, error } = await supabase
        .from('resource_bookings')
        .insert({
          resource_id: bookingData.service_id || null,
          booking_reference: bookingData.booking_reference,
          start_date: bookingData.start_date,
          end_date: bookingData.end_date,
          start_time: bookingData.start_time,
          end_time: bookingData.end_time,
          duration_type: 'monthly',
          duration_value: 1,
          total_amount: bookingData.total_amount,
          status: 'confirmed',
          guest_name: bookingData.contact_name,
          guest_email: bookingData.contact_email,
          guest_phone: bookingData.contact_phone,
          notes: JSON.stringify(bookingData.booking_metadata),
        })
        .select()
        .single();

      if (error) throw error;

      return data.id;
    } catch (error) {
      console.error('Error creating virtual office booking:', error);
      throw error;
    }
  }

  static async getUserBookings(userId: string): Promise<VirtualOfficeBookingResponse[]> {
    try {
      // Read from canonical resource_bookings
      const { data, error } = await supabase
        .from('resource_bookings')
        .select('*')
        .eq('guest_email', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return (data || []).map(booking => {
        const metadata = (() => {
          try {
            return typeof booking.notes === 'string' ? JSON.parse(booking.notes) : {};
          } catch { return {}; }
        })();
        const status = this.mapStatus(booking.status);
        
        return {
          id: booking.id,
          booking_reference: booking.booking_reference,
          status: status,
          service_details: null,
          customer_info: metadata.customer_info || {},
          booking_details: metadata.booking_details || {},
          pricing_breakdown: metadata.pricing_breakdown || {},
          created_at: booking.created_at,
          updated_at: booking.updated_at
        };
      });
    } catch (error) {
      console.error('Error fetching virtual office bookings:', error);
      return [];
    }
  }

  private static mapStatus(status: string): 'confirmed' | 'pending' | 'completed' | 'cancelled' {
    const statusMap: Record<string, 'confirmed' | 'pending' | 'completed' | 'cancelled'> = {
      'confirmed': 'confirmed',
      'pending': 'pending',
      'cancelled': 'cancelled',
      'completed': 'completed'
    };
    return statusMap[status] || 'pending';
  }
}
