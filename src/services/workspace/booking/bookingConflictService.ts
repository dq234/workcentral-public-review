
import { BookingConflict, BookingConflictCheck } from "./types";
import { checkHourlyBookingConflicts } from "./hourlyConflictChecker";
import { checkDailyBookingConflicts } from "./dailyConflictChecker";

export const checkBookingConflicts = async (params: BookingConflictCheck): Promise<BookingConflict> => {
  const { serviceType, spaceId, date, startTime, endTime, duration } = params;
  
  try {
    // For hourly bookings (meeting rooms, training rooms)
    if ((serviceType === 'meeting-room' || serviceType === 'training-room') && startTime && endTime) {
      return await checkHourlyBookingConflicts(spaceId, date, startTime, endTime);
    }
    
    // For daily/longer bookings (coworking, office suites)
    if (serviceType === 'coworking-space' || serviceType === 'office-suite') {
      return await checkDailyBookingConflicts(spaceId, date, duration || 'daily');
    }
    
    return { hasConflict: false, conflictingBookings: [] };
  } catch (error) {
    console.error('Error checking booking conflicts:', error);
    return { 
      hasConflict: true, 
      conflictingBookings: [],
      message: 'Unable to verify availability. Please try again.'
    };
  }
};

// Re-export everything for backwards compatibility
export * from "./types";
export * from "./availabilityService";
