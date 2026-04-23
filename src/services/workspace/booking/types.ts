
import { ServiceType as BookingServiceType } from '@/types/booking';

export interface BookingRequest {
  serviceType: BookingServiceType;
  date: string;
  time: string;
  duration: number;
  location: string;
  contactInfo: {
    name: string;
    email: string;
    phone: string;
  };
}

export interface BookingResponse {
  id: string;
  status: 'confirmed' | 'pending' | 'rejected';
  bookingDetails: BookingRequest;
  createdAt: string;
}

export interface BookingConflict {
  hasConflict: boolean;
  conflictingBookings: ConflictingBooking[];
  message?: string;
}

export interface ConflictingBooking {
  id: string;
  customerName: string;
  date: string;
  startTime: string;
  endTime: string;
}

export interface BookingConflictCheck {
  serviceType: BookingServiceType;
  spaceId: string;
  date: Date;
  startTime?: string;
  endTime?: string;
  duration?: string;
}
