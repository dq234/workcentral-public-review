export type PaymentContextType = 
  | 'booking' 
  | 'virtual_office' 
  | 'coworking' 
  | 'private_office' 
  | 'invoice' 
  | 'unknown';

export interface PaymentEvent {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  order_id: string | null;
  customer_email: string;
  customer_name: string | null;
  payment_gateway: string;
  payment_context: PaymentContextType;
  metadata: PaymentMetadata;
  status: string;
  billing_cycle: string | null;
  verified_at: string | null;
  created_at: string;
}

export interface PaymentMetadata {
  // Booking-specific
  room_name?: string;
  branch?: string;
  location_name?: string;
  booking_date?: string;
  start_time?: string;
  end_time?: string;
  duration_hours?: number;
  booking_id?: string;
  user_id?: string;
  // Virtual office-specific
  plan_name?: string;
  business_name?: string;
  // Generic
  description?: string;
  [key: string]: unknown;
}
