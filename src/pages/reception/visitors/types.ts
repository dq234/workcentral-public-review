
export interface Visitor {
  id: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  company?: string;
  purpose?: string; // Fix: Add purpose property for backward compatibility
  purpose_of_visit?: string; // Add database field
  host_name?: string;
  check_in_time?: string;
  check_out_time?: string;
  status?: 'checked_in' | 'checked_out' | 'expected';
  photo_url?: string;
  qr_code?: string;
  visitor_token?: string;
  visit_count?: number;
  metadata?: any;
  created_at?: string;
  first_seen_at?: string;
  last_seen_at?: string;
  is_bot?: boolean;
  visitor_type?: 'business' | 'interview' | 'delivery' | 'service_provider' | 'vip';
  badge_number?: string;
  created_by?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
  expected_checkout_time?: string;
}

export interface VisitorFormProps {
  onSuccess: () => Promise<void>;
}

export interface FacialRecognitionProps {
  onSuccess: () => Promise<void>;
}

export interface QRCodeSystemProps {
  onSuccess: () => Promise<void>;
}

export interface AIKioskAssistantProps {
  onSuccess?: () => Promise<void>;
}

export interface LocationContext {
  locationName: string;
  locationCity: string;
  locationAddress: string;
  operatingHours: string;
  amenities: string[];
  contactInfo: {
    phone: string;
    email: string;
  } | null;
}

export interface LocationAwareVisitor extends Visitor {
  location_id?: string;
  location_context?: LocationContext;
}

export interface VisitorWithLocation {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  company: string;
  visitor_type: 'business' | 'interview' | 'delivery' | 'service_provider' | 'vip';
  location_id: string;
  location_context: LocationContext;
  check_in_time: string;
  status: 'checked_in' | 'checked_out' | 'expected';
  created_at: string;
}

// Multi-tenant interfaces for Phase 2
export interface MultiTenantVisitor extends VisitorWithLocation {
  workspace_id: string;
  host_id?: string;
  host_name?: string;
  purpose_of_visit?: string;
}

export interface CompanyHost {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  workspace_id: string;
  role?: string;
  department?: string;
}

export interface VisitorNotification {
  id: string;
  visitor_id: string;
  host_id: string;
  notification_type: 'arrival' | 'waiting' | 'checked_out';
  status: 'sent' | 'delivered' | 'read';
  sent_at: string;
  read_at?: string;
}
