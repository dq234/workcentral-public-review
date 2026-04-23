
import { supabase } from '@/integrations/supabase/client';
import { ServiceType } from '@/types/booking';

export interface BookingSuggestion {
  type: 'similar_time' | 'bundle' | 'alternative';
  title: string;
  description: string;
  data: any;
}

export class SmartBookingService {
  static async getRecommendations(preferences: {
    budget?: number;
    location?: string;
    capacity?: number;
    duration?: string;
  }) {
    try {
      // Get user booking history for pattern analysis
      const { data: bookingHistory } = await supabase
        .from('unified_bookings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      // Analyze preferences and suggest services
      const recommendations = await this.analyzeAndRecommend(preferences, bookingHistory || []);
      
      return recommendations;
    } catch (error) {
      console.error('Error getting recommendations:', error);
      return [];
    }
  }

  static async getSimilarTimeSlots(
    serviceId: string,
    serviceType: ServiceType,
    preferredDate: string,
    preferredTime: string
  ): Promise<BookingSuggestion[]> {
    try {
      // Mock similar time slots for now
      const suggestions: BookingSuggestion[] = [
        {
          type: 'similar_time',
          title: 'Similar Time Available',
          description: `${preferredTime} slot is booked, but ${this.getAlternativeTime(preferredTime)} is available`,
          data: {
            alternativeTime: this.getAlternativeTime(preferredTime),
            date: preferredDate
          }
        }
      ];
      
      return suggestions;
    } catch (error) {
      console.error('Error getting similar time slots:', error);
      return [];
    }
  }

  static async getBundleRecommendations(
    serviceType: ServiceType,
    serviceId: string
  ): Promise<BookingSuggestion[]> {
    try {
      const suggestions: BookingSuggestion[] = [];
      
      if (serviceType === 'meeting-room') {
        suggestions.push({
          type: 'bundle',
          title: 'Meeting Package Deal',
          description: 'Book 5 hours and get 1 hour free',
          data: {
            discount: '20%',
            minimumHours: 5
          }
        });
      }
      
      return suggestions;
    } catch (error) {
      console.error('Error getting bundle recommendations:', error);
      return [];
    }
  }

  private static getAlternativeTime(preferredTime: string): string {
    const [hours, minutes] = preferredTime.split(':').map(Number);
    const alternativeHour = hours + 1;
    return `${alternativeHour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }

  private static async analyzeAndRecommend(preferences: any, history: any[]) {
    // Simple recommendation logic
    const recommendations = [];

    // If user frequently books meeting rooms, suggest similar
    const meetingRoomBookings = history.filter(b => b.service_type === 'meeting-room');
    if (meetingRoomBookings.length > 0) {
      recommendations.push({
        type: 'meeting-room' as ServiceType,
        reason: 'Based on your meeting room booking history',
        confidence: 0.8
      });
    }

    // If user books coworking spaces, suggest coworking
    const coworkingBookings = history.filter(b => b.service_type === 'coworking-space');
    if (coworkingBookings.length > 0) {
      recommendations.push({
        type: 'coworking-space' as ServiceType,
        reason: 'You frequently use coworking spaces',
        confidence: 0.7
      });
    }

    return recommendations;
  }

  static async optimizeBookingFlow(serviceType: ServiceType, userPreferences: any) {
    // Optimize the booking flow based on service type and user preferences
    const optimizations = [];

    if (serviceType === 'meeting-room') {
      optimizations.push('pre-fill-equipment-preferences');
      optimizations.push('suggest-recurring-booking');
    }

    if (serviceType === 'coworking-space') {
      optimizations.push('show-desk-preferences');
      optimizations.push('highlight-amenities');
    }

    return optimizations;
  }
}
