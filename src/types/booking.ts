
export type ServiceType = 
  | 'meeting-room' 
  | 'training-room' 
  | 'coworking-space' 
  | 'office-suite' 
  | 'private-office'
  | 'virtual-office' 
  | 'business-setup' 
  | 'recruitment' 
  | 'training' 
  | 'digital-tools';

export type BookingDuration = 
  | 'hourly' 
  | 'half-day' 
  | 'full-day' 
  | 'daily' 
  | 'weekly' 
  | 'monthly' 
  | 'quarterly' 
  | 'yearly';

export interface ContactInfo {
  name: string;
  email: string;
  phone: string;
  company?: string;
}

export interface UnifiedBookingRequest {
  service_id: string;
  service_type: ServiceType;
  duration: string;
  duration_value?: number;
  start_date: string;
  end_date?: string;
  start_time?: string;
  end_time?: string;
  attendees?: number;
  contact_info: ContactInfo;
  special_requests?: string;
  event_title?: string;
  total_amount: number;
  payment_method?: string;
}

export interface BookingResponse {
  id: string;
  status: 'confirmed' | 'pending' | 'rejected';
  booking_reference: string;
  created_at: string;
  payment_status?: string;
}

export interface UnifiedService {
  id: string;
  name: string;
  type: ServiceType;
  description: string;
  location: string;
  location_id: string;
  capacity: number;
  status: 'available' | 'unavailable' | 'maintenance';
  hourly_rate?: number;
  half_day_rate?: number;
  full_day_rate?: number;
  daily_rate?: number;
  weekly_rate?: number;
  monthly_rate?: number;
  equipment?: string[];
  amenities?: string[];
  features?: string[];
  images: string[];
  full_day_hours?: number;
}

export interface UnifiedBookingResponse {
  id: string;
  booking_reference: string;
  status: string;
  service?: UnifiedService;
  booking_details: UnifiedBookingRequest;
  payment_status?: string;
  paid_at?: string;
  invoice_id?: string;
  created_at: string;
  updated_at: string;
}

export interface AvailabilityQuery {
  serviceId: string;
  serviceType: ServiceType;
  startDate: string;
  endDate?: string;
  duration: BookingDuration;
}

export interface BookingSlot {
  startTime: string;
  endTime: string;
  available: boolean;
  price?: number;
  reason?: string;
}

export interface PricingQuery {
  serviceId: string;
  serviceType: ServiceType;
  duration: BookingDuration;
  startDate: string;
  endDate?: string;
  attendees?: number;
}

export interface PricingBreakdown {
  duration: string;
  rate: number;
  quantity: number;
  subtotal: number;
}

export interface PricingResult {
  basePrice: number;
  discountedPrice: number;
  discount: number;
  discountType?: string;
  currency: string;
  breakdown: PricingBreakdown[];
}
