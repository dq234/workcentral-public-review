
import { supabase } from '@/integrations/supabase/client';
import { AvailabilityQuery, BookingSlot, ServiceType } from '@/types/booking';

export class AvailabilityEngine {
  static async checkAvailability(query: AvailabilityQuery): Promise<BookingSlot[]> {
    try {
      // Mock availability data for demonstration
      const timeSlots = [
        '09:00', '10:00', '11:00', '12:00', '13:00', 
        '14:00', '15:00', '16:00', '17:00'
      ];

      const slots: BookingSlot[] = timeSlots.map((time, index) => {
        const startTime = time;
        const endTime = `${parseInt(time.split(':')[0]) + 1}:00`;
        
        return {
          startTime,
          endTime,
          available: index % 3 !== 0, // Make every 3rd slot unavailable for demo
          price: this.calculateSlotPrice(query.serviceType, query.duration),
          reason: index % 3 === 0 ? 'Already booked' : undefined
        };
      });

      return slots;
    } catch (error) {
      console.error('Error checking availability:', error);
      return [];
    }
  }

  private static calculateSlotPrice(serviceType: ServiceType, duration: string): number {
    const basePrices: Record<ServiceType, number> = {
      'meeting-room': 5000,
      'training-room': 8000,
      'coworking-space': 3000,
      'office-suite': 15000,
      'private-office': 12000,
      'virtual-office': 2000,
      'business-setup': 10000,
      'recruitment': 5000,
      'training': 8000,
      'digital-tools': 3000
    };

    return basePrices[serviceType] || 5000;
  }

  static async getBookingConflicts(serviceId: string, startDate: string, endDate: string) {
    // For now, return empty array since we don't have actual booking data
    return [];
  }
}
