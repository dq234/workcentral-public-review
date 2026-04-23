
// Main workspace services
export * from './meetingRoomService';
export * from './coworkingService';
export * from './office-suite';

// Booking utilities - only export what's needed to avoid conflicts
export { 
  generateBookingReference, 
  formatBookingDate,
  getBookingStatusColor,
  getBookingStatusText
} from './booking/bookingUtilsService';
