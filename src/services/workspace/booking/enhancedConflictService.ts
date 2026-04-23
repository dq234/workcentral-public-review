
import { supabase } from '@/integrations/supabase/client';
import { ServiceType as BookingServiceType } from '@/types/booking';

export interface ConflictCheckRequest {
  serviceType: BookingServiceType;
  spaceId: string;
  date: string;
  startTime?: string;
  endTime?: string;
  duration?: string;
}

export interface ConflictResult {
  hasConflict: boolean;
  conflictingBookings: any[];
  message?: string;
  suggestions?: string[];
  severity?: 'low' | 'medium' | 'high';
}

export class EnhancedConflictService {
  static async checkAdvancedConflicts(request: ConflictCheckRequest): Promise<ConflictResult> {
    const { serviceType, spaceId, date, startTime, endTime, duration } = request;
    
    try {
      // For hourly bookings (meeting rooms, training rooms)
      if ((serviceType === 'meeting-room' || serviceType === 'training-room') && startTime && endTime) {
        return await this.checkHourlyConflicts(spaceId, date, startTime, endTime);
      }
      
      // For daily/longer bookings (coworking, office suites)
      if (serviceType === 'coworking-space' || serviceType === 'office-suite') {
        return await this.checkDailyConflicts(spaceId, date, duration || '1');
      }
      
      return { hasConflict: false, conflictingBookings: [] };
    } catch (error) {
      console.error('Error checking booking conflicts:', error);
      return { 
        hasConflict: true, 
        conflictingBookings: [],
        message: 'Unable to verify availability. Please try again.',
        severity: 'high'
      };
    }
  }

  private static async checkHourlyConflicts(
    spaceId: string, 
    date: string, 
    startTime: string, 
    endTime: string
  ): Promise<ConflictResult> {
    const startDateTime = `${date}T${startTime}:00Z`;
    const endDateTime = `${date}T${endTime}:00Z`;

    // Add 30-minute buffer before and after for setup/cleanup
    const bufferStart = new Date(startDateTime);
    bufferStart.setMinutes(bufferStart.getMinutes() - 30);
    
    const bufferEnd = new Date(endDateTime);
    bufferEnd.setMinutes(bufferEnd.getMinutes() + 30);

    // SSOT: use resource_bookings instead of legacy room_bookings
    const { data: conflicts, error } = await supabase
      .from('resource_bookings')
      .select('*')
      .eq('resource_id', spaceId)
      .gte('start_time', startDateTime)
      .lte('end_time', endDateTime)
      .neq('status', 'cancelled');

    if (error) {
      console.error('Error checking room conflicts:', error);
      throw error;
    }

    if (conflicts && conflicts.length > 0) {
      const suggestions = this.generateHourlySuggestions(date, startTime, endTime, conflicts);
      
      return {
        hasConflict: true,
        conflictingBookings: conflicts,
        message: `Time slot conflicts with ${conflicts.length} existing booking(s)`,
        suggestions,
        severity: 'high'
      };
    }

    // Check if booking is too close to existing bookings (within buffer time)
    const { data: nearbyBookings } = await supabase
      .from('resource_bookings')
      .select('*')
      .eq('resource_id', spaceId)
      .gte('start_time', bufferStart.toISOString())
      .lte('end_time', bufferEnd.toISOString())
      .neq('status', 'cancelled');

    if (nearbyBookings && nearbyBookings.length > 0) {
      return {
        hasConflict: false,
        conflictingBookings: nearbyBookings,
        message: 'Your booking is close to existing reservations. Consider buffer time for setup.',
        severity: 'low'
      };
    }

    return { hasConflict: false, conflictingBookings: [] };
  }

  private static async checkDailyConflicts(
    spaceId: string, 
    date: string, 
    duration: string
  ): Promise<ConflictResult> {
    const durationDays = parseInt(duration);
    const startDate = new Date(date);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + durationDays - 1);

    // For coworking spaces
    const { data: coworkingConflicts, error: coworkingError } = await supabase
      .from('coworking_bookings')
      .select('*')
      .eq('coworking_id', spaceId)
      .neq('status', 'cancelled')
      .or(`and(start_date.lte.${endDate.toISOString().split('T')[0]},end_date.gte.${date})`);

    if (coworkingError) {
      console.error('Error checking coworking conflicts:', coworkingError);
    }

    // For office suites
    const { data: officeConflicts, error: officeError } = await supabase
      .from('office_leases')
      .select('*')
      .eq('suite_id', spaceId)
      .neq('status', 'cancelled')
      .or(`and(start_date.lte.${endDate.toISOString().split('T')[0]},end_date.gte.${date})`);

    if (officeError) {
      console.error('Error checking office conflicts:', officeError);
    }

    const allConflicts = [...(coworkingConflicts || []), ...(officeConflicts || [])];

    if (allConflicts.length > 0) {
      const suggestions = this.generateDailySuggestions(date, durationDays, allConflicts);
      
      return {
        hasConflict: true,
        conflictingBookings: allConflicts,
        message: `Date range conflicts with ${allConflicts.length} existing booking(s)`,
        suggestions,
        severity: 'high'
      };
    }

    return { hasConflict: false, conflictingBookings: [] };
  }

  private static generateHourlySuggestions(
    date: string, 
    startTime: string, 
    endTime: string, 
    conflicts: any[]
  ): string[] {
    const suggestions: string[] = [];
    
    // Suggest earlier time slots
    const requestedStart = new Date(`${date}T${startTime}:00Z`);
    const earlierStart = new Date(requestedStart);
    earlierStart.setHours(earlierStart.getHours() - 2);
    
    if (earlierStart.getHours() >= 8) {
      suggestions.push(`Try booking 2 hours earlier: ${earlierStart.toTimeString().slice(0, 5)}`);
    }

    // Suggest later time slots
    const requestedEnd = new Date(`${date}T${endTime}:00Z`);
    const laterStart = new Date(requestedEnd);
    laterStart.setMinutes(laterStart.getMinutes() + 30); // 30-minute buffer
    
    if (laterStart.getHours() < 18) {
      suggestions.push(`Try booking after ${laterStart.toTimeString().slice(0, 5)}`);
    }

    // Suggest next available day
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    suggestions.push(`Consider booking for ${nextDay.toISOString().split('T')[0]}`);

    return suggestions;
  }

  private static generateDailySuggestions(
    date: string, 
    duration: number, 
    conflicts: any[]
  ): string[] {
    const suggestions: string[] = [];
    
    // Suggest alternative start dates
    const requestedDate = new Date(date);
    
    // Try 1 week later
    const weekLater = new Date(requestedDate);
    weekLater.setDate(weekLater.getDate() + 7);
    suggestions.push(`Try starting ${weekLater.toISOString().split('T')[0]}`);
    
    // Try 1 month later
    const monthLater = new Date(requestedDate);
    monthLater.setMonth(monthLater.getMonth() + 1);
    suggestions.push(`Consider ${monthLater.toISOString().split('T')[0]} for better availability`);
    
    // Suggest shorter duration
    if (duration > 1) {
      suggestions.push(`Try a shorter duration: ${Math.ceil(duration / 2)} ${duration > 30 ? 'months' : 'days'}`);
    }

    return suggestions;
  }

  static async getAvailabilityCalendar(
    serviceType: BookingServiceType,
    spaceId: string,
    monthYear: string
  ): Promise<{ [date: string]: boolean }> {
    const availability: { [date: string]: boolean } = {};
    
    try {
      // Generate all dates for the month
      const [year, month] = monthYear.split('-').map(Number);
      const daysInMonth = new Date(year, month, 0).getDate();
      
      for (let day = 1; day <= daysInMonth; day++) {
        const date = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        
        const conflict = await this.checkAdvancedConflicts({
          serviceType,
          spaceId,
          date,
          startTime: '09:00',
          endTime: '10:00',
          duration: '1'
        });
        
        availability[date] = !conflict.hasConflict;
      }
    } catch (error) {
      console.error('Error getting availability calendar:', error);
    }
    
    return availability;
  }
}
