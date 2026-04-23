
import { ServiceType } from './booking';

export interface ComprehensiveService {
  id: string;
  name: string;
  description: string;
  category: ServiceCategory;
  service_type: string; // Changed from ServiceType to string to accommodate all service types
  pricing: {
    base_price: number;
    currency: string;
    billing_period: 'hourly' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'one_time';
    setup_fee?: number; // Added optional setup_fee
  };
  features: string[];
  location: {
    address: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
  };
  availability: {
    status: 'available' | 'unavailable';
  };
  status: 'active' | 'inactive' | 'draft';
}

export type ServiceCategory = 'physical-workspace' | 'virtual-office' | 'business-setup';

export type BusinessSetupServiceType = 
  | 'business_registration' 
  | 'virtual_office_setup' 
  | 'compliance_consultation'
  | 'tax_registration'
  | 'permit_assistance';

export interface BusinessSetupBookingRequest {
  service_id: string;
  service_type: BusinessSetupServiceType;
  contact_info: {
    name: string;
    email: string;
    phone: string;
    company_name?: string;
  };
  urgency_level: 'standard' | 'expedited' | 'rush';
  additional_services: string[];
  special_requirements?: string;
  consultation_preferred: boolean;
  timeline: string;
  total_amount: number;
}

export interface VirtualOfficeBookingRequest {
  service_id: string;
  customer_info: {
    name: string;
    email: string;
    phone: string;
    company_name?: string;
  };
  booking_details: {
    plan_type: string;
    billing_cycle: 'monthly' | 'yearly';
    start_date: string;
    add_ons?: string[];
  };
  pricing_breakdown: {
    base_price: number;
    setup_fee?: number;
    total_amount: number;
  };
  payment_method: string;
}

export interface VirtualOfficeBookingResponse {
  id: string;
  booking_reference: string;
  status: 'confirmed' | 'cancelled' | 'completed' | 'pending';
  service_details: VirtualOfficeService | null;
  customer_info: any;
  booking_details: any;
  pricing_breakdown: any;
  created_at: string;
  updated_at: string;
}

export interface BusinessSetupBookingResponse {
  id: string;
  booking_reference: string;
  status: 'confirmed' | 'cancelled' | 'completed' | 'in-progress';
  service_details: {
    estimated_duration: string;
    required_documents: string[];
    government_agencies: string[];
    compliance_requirements: string[];
  };
  booking_details: {
    service_type: BusinessSetupServiceType;
    customer_info: any;
    timeline: string;
    additional_services: string[];
  };
  created_at: string;
  updated_at: string;
  next_steps: string[];
  estimated_completion: string;
}

export interface VirtualOfficeService extends ComprehensiveService {
  category: 'virtual-office';
  service_type: 'virtual-office';
  plan_name: string;
  plan_description: string;
  pricing: {
    base_price: number;
    currency: string;
    billing_period: 'monthly' | 'yearly';
    setup_fee?: number;
  };
  features: string[];
  benefits: string[];
  address_details: {
    street_address: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
  included_services: {
    mail_services: string[];
    phone_services?: string[];
    meeting_room_access?: boolean;
  };
}

export interface BusinessSetupService extends ComprehensiveService {
  category: 'business-setup';
  service_type: BusinessSetupServiceType;
  service_details: {
    estimated_duration: string;
    required_documents: string[];
    government_agencies: string[];
    compliance_requirements: string[];
  };
  process_details: {
    steps: string[];
    timeline: string;
    requirements: string[];
  };
  deliverables: string[];
}

export interface PhysicalWorkspaceService extends ComprehensiveService {
  category: 'physical-workspace';
  service_type: ServiceType;
  location_details: {
    floor?: string;
    room_number?: string;
    building_name?: string;
  };
  physical_attributes: {
    capacity: number;
    size_sqft?: number;
    equipment: string[];
    amenities: string[];
  };
}
