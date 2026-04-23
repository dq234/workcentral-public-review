import { ResourceGallery } from './media';

export interface MeetingRoom {
  id: string;
  name: string;
  room_name: string;
  location: string;
  location_id: string;
  location_name: string;
  capacity: number;
  hourly_rate: number;
  amenities: string[];
  images: string[];
  description: string;
  room_type: string;
  availability: Record<string, any>;
  equipment: string[];
  features: string[];
  status: string;
  gallery?: ResourceGallery;
}

export interface OfficeSuite {
  id: string;
  name: string;
  size: string;
  size_sqft: number;
  capacity: number;
  price_monthly: number;
  price_quarterly: number;
  price_yearly: number;
  price_daily?: number;
  description: string;
  location: string;
  location_id: string;
  location_name: string;
  suite_number: string;
  status: string;
  features: string[];
  amenities: string[];
  images: string[];
  floor_plan_url: string;
  availability_date: string;
}

export interface CoworkingSpace {
  id: string;
  name: string;
  location: string;
  location_id: string;
  location_name: string;
  capacity: number;
  hourly_rate?: number;
  daily_rate?: number;
  weekly_rate?: number;
  monthly_rate?: number;
  price_per_day?: number;
  price_per_week?: number;
  price_per_month?: number;
  amenities: string[];
  images: string[];
  description: string;
  operating_hours?: string;
  status: string;
  availability?: Record<string, any>;
}

// Additional types that were missing
export type RoomType = 'meeting' | 'training' | 'conference';
export type CoworkingBookingType = 'day_pass' | 'week_pass' | 'month_pass';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface RoomBooking {
  id: string;
  room_id: string;
  user_id: string;
  start_time: string;
  end_time: string;
  booking_date: string;
  room_type: string;
  status: string;
  total_amount: number;
  booking_reference: string;
  created_at: string;
  num_attendees?: number;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  special_requests?: string;
}

export interface CoworkingBooking {
  id: string;
  coworking_id: string;
  user_id: string;
  start_date: string;
  end_date: string;
  booking_type: string;
  status: string;
  total_amount: number;
  booking_reference: string;
}

export interface OfficeLease {
  id: string;
  office_id: string;
  user_id: string;
  start_date: string;
  end_date: string;
  monthly_rate: number;
  monthly_amount: number;
  payment_frequency: string;
  status: string;
  lease_terms: string;
  suite?: OfficeSuite;
}

export interface LocationInfo {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}
