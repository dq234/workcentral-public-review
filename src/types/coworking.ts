/**
 * Coworking Access Engine Types
 */

export interface CoworkingPassType {
  id: string;
  code: 'hour' | 'day' | 'week' | 'month';
  name: string;
  duration_unit: 'hour' | 'day' | 'week' | 'month';
  duration_value: number;
  display_order: number;
  is_active: boolean;
}

export interface CoworkingLocation {
  id: string;
  name: string;
  slug: string;
  address: string;
  city: string;
  state: string;
  country?: string;
  status?: string;
  operating_hours?: Record<string, any>;
  amenities?: string[];
  images?: string[];
}

export interface CoworkingPricing {
  id: string;
  location_id: string;
  pass_type_id: string;
  tier: 'standard' | 'premium';
  base_price: number;
  currency: string;
  includes_refreshments: boolean;
  is_available: boolean;
  notes?: string;
  // Joined data
  location?: CoworkingLocation;
  pass_type?: CoworkingPassType;
}

export interface CoworkingPackage {
  id: string;
  code: string;
  name: string;
  description?: string;
  price_delta: number;
  applicable_location_ids: string[];
  applicable_pass_types: string[];
  is_active: boolean;
}

export type CoworkingOrderStatus = 'draft' | 'issued' | 'paid' | 'active' | 'expired' | 'cancelled' | 'refunded';

export interface CoworkingAccessOrder {
  id: string;
  user_id: string;
  location_id: string;
  pass_type_id: string;
  pricing_id?: string;
  package_ids: string[];
  status: CoworkingOrderStatus;
  start_at?: string;
  end_at?: string;
  amount_subtotal: number;
  amount_packages: number;
  amount_total: number;
  currency: string;
  invoice_id?: string;
  membership_id?: string;
  idempotency_key?: string;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
  // Joined data
  location?: CoworkingLocation;
  pass_type?: CoworkingPassType;
  invoice?: CoworkingInvoice;
}

export type MembershipStatus = 'pending' | 'active' | 'past_due' | 'cancelled' | 'expired' | 'suspended';
export type RenewalMode = 'auto' | 'manual';
export type LocationScope = 'single' | 'city' | 'regional' | 'national' | 'global';
export type HelpdeskSupport = 'standard' | 'premium';

export interface CoworkingMembershipTier {
  id: string;
  code: string;
  name: string;
  description?: string;
  location_scope: LocationScope;
  applicable_cities: string[];
  
  // Default entitlements for this tier
  default_desk_access: boolean;
  default_business_hours_access: boolean;
  default_extended_hours_access: boolean;
  default_weekend_access: boolean;
  default_helpdesk_support: HelpdeskSupport;
  default_refreshment_included: boolean;
  default_premium_area_access: boolean;
  default_monthly_meeting_room_hours: number;
  default_community_profile_enabled: boolean;
  default_member_directory_visibility: boolean;
  default_community_events_access: boolean;
  default_partner_perks_access: boolean;
  default_printing_credits: number;
  default_event_credits: number;
  
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CoworkingMembership {
  id: string;
  user_id: string;
  location_id: string;
  pricing_id?: string;
  tier_id?: string;
  tier: string;
  status: MembershipStatus;
  renewal_mode: RenewalMode;
  current_period_start?: string;
  current_period_end?: string;
  next_invoice_at?: string;
  payment_method_type?: string;
  payment_method_last4?: string;
  cancelled_at?: string;
  cancellation_reason?: string;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
  // Joined data
  location?: CoworkingLocation;
  membership_tier?: CoworkingMembershipTier;
}

export interface CoworkingEntitlement {
  id: string;
  user_id: string;
  source_type: 'pass' | 'membership';
  source_id: string;
  location_id: string;
  valid_from: string;
  valid_until: string;
  
  // Access entitlements
  desk_access: boolean;
  business_hours_access: boolean;
  extended_hours_access: boolean;
  weekend_access: boolean;
  
  // Benefits
  helpdesk_support: HelpdeskSupport;
  refreshment_included: boolean;
  premium_area_access: boolean;
  
  // Credits
  monthly_meeting_room_hours: number;
  printing_credits: number;
  event_credits: number;
  
  // Community privileges
  community_profile_enabled: boolean;
  member_directory_visibility: boolean;
  community_events_access: boolean;
  partner_perks_access: boolean;
  
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Joined data
  location?: CoworkingLocation;
}

export type InvoiceStatus = 'draft' | 'issued' | 'paid' | 'void' | 'past_due' | 'refunded';
export type PaymentProvider = 'paystack' | 'flutterwave' | 'manual' | 'bank_transfer';

export interface CoworkingInvoice {
  id: string;
  user_id: string;
  order_id?: string;
  membership_id?: string;
  invoice_number: string;
  status: InvoiceStatus;
  amount: number;
  currency: string;
  description?: string;
  line_items: Array<{
    description: string;
    quantity: number;
    unit_price: number;
    total: number;
  }>;
  due_at?: string;
  paid_at?: string;
  voided_at?: string;
  provider?: PaymentProvider;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export type PaymentStatus = 'initiated' | 'pending' | 'succeeded' | 'failed' | 'refunded';

export interface CoworkingPayment {
  id: string;
  user_id: string;
  invoice_id: string;
  provider: PaymentProvider;
  provider_reference?: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  idempotency_key?: string;
  provider_response: Record<string, any>;
  verified_at?: string;
  failed_at?: string;
  failure_reason?: string;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface CoworkingCheckin {
  id: string;
  user_id: string;
  location_id: string;
  entitlement_id?: string;
  source_type: 'pass' | 'membership';
  source_id: string;
  checked_in_at: string;
  checked_out_at?: string;
  duration_minutes?: number;
  check_in_method: 'qr' | 'manual' | 'nfc' | 'biometric';
  device_info: Record<string, any>;
  metadata: Record<string, any>;
  created_at: string;
}

// UI State Types
export interface CoworkingAccessSelection {
  locationId: string;
  passTypeCode: 'hour' | 'day' | 'week' | 'month';
  tier: 'standard' | 'premium';
  packageIds: string[];
  startDate?: Date;
  quantity?: number; // For hourly passes
}

export interface CoworkingPriceBreakdown {
  basePrice: number;
  packagesTotal: number;
  subtotal: number;
  total: number;
  currency: string;
  items: Array<{
    label: string;
    amount: number;
  }>;
}

// API Response Types
export interface CoworkingLocationWithPricing extends CoworkingLocation {
  pricing: CoworkingPricing[];
  lowestPrice?: number;
  isAvailable: boolean;
}

export interface InitPaymentResponse {
  success: boolean;
  authorization_url?: string;
  reference?: string;
  payment_id?: string;
  invoice_id?: string;
  order_id?: string;
  error?: string;
}

export interface VerifyPaymentResponse {
  success: boolean;
  status: 'already_paid' | 'verified' | 'failed' | 'pending';
  order?: CoworkingAccessOrder;
  membership?: CoworkingMembership;
  entitlement?: CoworkingEntitlement;
  error?: string;
}
