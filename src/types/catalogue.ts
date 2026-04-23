// Catalogue and booking system types
export interface Location {
  id: string;
  slug: string;
  name: string;
  city: string;
  address: string;
  latitude?: number;
  longitude?: number;
  is_active: boolean;
  display_order: number;
  hero_image_url?: string;
  gallery: string[];
  opening_hours: Record<string, { open: string; close: string }>;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  slug: string;
  name: string;
  category: 'coworking' | 'meeting' | 'training' | 'private_office';
  description?: string;
  default_amenities: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Room {
  id: string;
  location_id: string;
  service_id: string;
  name: string;
  capacity_min: number;
  capacity_max: number;
  features: string[];
  is_bookable: boolean;
  display_order: number;
  gallery: string[];
  created_at: string;
  updated_at: string;
  location?: Location;
  service?: Service;
  pricing?: PriceBook[];
}

export interface PriceBook {
  id: string;
  room_id: string;
  unit: 'hour' | 'day' | 'week' | 'month' | 'quarter' | 'year';
  price_ngn: number;
  is_active: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface AvailabilityWindow {
  id: string;
  room_id: string;
  weekday: number; // 0 = Sunday
  start_time: string;
  end_time: string;
  enabled: boolean;
  created_at: string;
}

export interface Reservation {
  id: string;
  tenant_id?: string;
  user_id: string;
  room_id: string;
  starts_at: string;
  ends_at: string;
  unit: 'hour' | 'day' | 'week' | 'month' | 'quarter' | 'year';
  quantity: number;
  subtotal_ngn: number;
  tax_ngn: number;
  total_ngn: number;
  status: 'pending' | 'paid' | 'cancelled' | 'refunded';
  payment_ref?: string;
  invoice_id?: string;
  meta: Record<string, any>;
  created_at: string;
  updated_at: string;
  room?: Room;
}

export interface Offer {
  id: string;
  label: string;
  location_id?: string;
  service_id?: string;
  room_id?: string;
  discount_type: 'flat' | 'percent';
  amount: number;
  valid_from: string;
  valid_to: string;
  terms?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BookingRequest {
  room_id: string;
  starts_at: string;
  ends_at: string;
  unit: 'hour' | 'day' | 'week' | 'month' | 'quarter' | 'year';
  quantity: number;
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  company?: string;
  special_requests?: string;
}

export interface PricingResult {
  subtotal_ngn: number;
  tax_ngn: number;
  total_ngn: number;
  discount_ngn?: number;
  breakdown: Array<{
    label: string;
    amount: number;
  }>;
}

export interface AvailabilityCheck {
  available: boolean;
  conflicts?: Array<{
    starts_at: string;
    ends_at: string;
    reason: string;
  }>;
}

// Wizard step types
export interface BookingWizardData {
  step: number;
  category?: string;
  location?: Location;
  room?: Room;
  selectedDate?: string;
  selectedTime?: string;
  duration?: string;
  unit?: 'hour' | 'day' | 'week' | 'month' | 'quarter' | 'year';
  quantity?: number;
  contact?: {
    name: string;
    email: string;
    phone?: string;
    company?: string;
  };
  specialRequests?: string;
  pricing?: PricingResult;
}

// Lead capture
export interface LeadRequest {
  contact_name: string;
  email: string;
  phone?: string;
  interest: {
    category?: string;
    location?: string;
    budget_range?: string;
    timeline?: string;
    requirements?: string;
  };
  source: string;
}