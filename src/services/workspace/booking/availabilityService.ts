
import { supabase } from '@/integrations/supabase/client';

interface AvailabilityRequest {
  serviceType: string;
  serviceId: string;
  date: string;
  duration?: string;
}

export class AvailabilityService {
  static async checkAvailability(request: AvailabilityRequest) {
    try {
      // Check real booking conflicts for the requested service/date
      const conflicts = await this.getBookingConflicts(
        request.serviceId,
        `${request.date}T00:00:00`,
        `${request.date}T23:59:59`
      );

      // Generate availability slots based on conflicts
      const hours = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
      
      return hours.map(time => ({
        time,
        available: !conflicts.some((c: any) => {
          const conflictStart = new Date(c.start_time).getHours();
          const slotHour = parseInt(time.split(':')[0]);
          return conflictStart === slotHour;
        })
      }));
    } catch (error) {
      console.error('Error checking availability:', error);
      throw error;
    }
  }

  static async getBookingConflicts(serviceId: string, startDate: string, endDate: string) {
    // SSOT: use resource_bookings instead of legacy unified_bookings
    const { data, error } = await supabase
      .from('resource_bookings')
      .select('*')
      .eq('resource_id', serviceId)
      .gte('start_time', startDate)
      .lte('end_time', endDate)
      .in('status', ['confirmed', 'pending']);

    if (error) {
      console.error('Error fetching booking conflicts:', error);
      throw error;
    }

    return data || [];
  }
}
