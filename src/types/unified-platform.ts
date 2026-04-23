export type PersonType = 'visitor' | 'client' | 'prospect';

export type SessionType = 'visitor_access' | 'client_access' | 'prospect_tour' | 'service_usage';

export type ServiceType = 'private_office' | 'shared_workspace' | 'virtual_office' | 'meeting_room' | 'training_room';

export type RelationshipType = 'subscription' | 'booking' | 'trial' | 'prospect_interest';

export type AccessMethod = 'manual' | 'qr_code' | 'rfid' | 'biometric';

export type SessionStatus = 'active' | 'completed' | 'overstayed' | 'emergency_exit';

export type InteractionType = 'initial_inquiry' | 'tour_visit' | 'follow_up' | 'proposal_sent' | 'negotiation' | 'closed_won' | 'closed_lost';

export interface UnifiedPersonProfile {
  id: string;
  person_type: PersonType;
  first_name: string;
  last_name: string;
  email?: string;
  phone_number?: string;
  company?: string;
  photo_url?: string;
  qr_code?: string;
  created_at: string;
  updated_at: string;
  metadata?: Record<string, unknown>;
}

export interface AccessSession {
  id: string;
  person_profile_id: string;
  workspace_location_id: string;
  session_type: SessionType;
  check_in_time: string;
  check_out_time?: string;
  expected_duration_minutes?: number;
  actual_duration_minutes?: number;
  purpose_of_visit?: string;
  host_name?: string;
  service_id?: string;
  access_method: AccessMethod;
  location_area?: string;
  notes?: string;
  status: SessionStatus;
  metadata?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  person_profile?: UnifiedPersonProfile;
}

export interface PersonServiceRelationship {
  id: string;
  person_profile_id: string;
  workspace_location_id: string;
  service_type: ServiceType;
  relationship_type: RelationshipType;
  subscription_id?: string;
  booking_id?: string;
  status: 'active' | 'inactive' | 'suspended' | 'expired' | 'cancelled';
  start_date?: string;
  end_date?: string;
  access_schedule?: Record<string, unknown>;
  allocated_hours?: number;
  used_hours: number;
  priority_level: number;
  metadata?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface ProspectInteraction {
  id: string;
  person_profile_id: string;
  workspace_location_id: string;
  interaction_type: InteractionType;
  interaction_date: string;
  sales_rep_id?: string;
  interaction_details?: string;
  lead_score: number;
  service_interest: string[];
  budget_range?: string;
  timeline_expectation?: string;
  next_action?: string;
  next_action_date?: string;
  outcome?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface CheckInFormData {
  person_type: PersonType;
  first_name: string;
  last_name: string;
  email?: string;
  phone_number?: string;
  company?: string;
  session_type: SessionType;
  purpose_of_visit?: string;
  host_name?: string;
  expected_duration_minutes?: number;
  service_id?: string;
  location_area?: string;
  notes?: string;
  qr_code?: string;
}

export interface UniversalAccessDashboardStats {
  activeVisitors: number;
  activeClients: number;
  todayProspects: number;
  totalAccessSessions: number;
  averageVisitDuration: number;
  topServices: Array<{ service: string; count: number }>;
  recentSessions: AccessSession[];
}

// Phase 2 Types

export type BookingStatus = 'confirmed' | 'pending' | 'cancelled' | 'completed' | 'no_show';
export type QRCodeType = 'access' | 'service' | 'member' | 'visitor';

export interface ServiceBooking {
  id: string;
  person_profile_id: string;
  workspace_location_id: string;
  service_type: ServiceType;
  booking_date: string;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  booking_status: BookingStatus;
  booking_notes?: string;
  booking_reference: string;
  created_by?: string;
  pricing_info: Record<string, unknown>;
  capacity_used: number;
  recurring_schedule?: Record<string, unknown>;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  person_profile?: UnifiedPersonProfile;
}

export interface QRCodeData {
  id: string;
  person_profile_id: string;
  qr_code_data: string;
  qr_type: QRCodeType;
  workspace_location_id?: string;
  valid_from: string;
  valid_until?: string;
  usage_count: number;
  max_usage?: number;
  is_active: boolean;
  permissions: Record<string, unknown>;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  person_profile?: UnifiedPersonProfile;
}

export interface AnalyticsEvent {
  id: string;
  event_type: string;
  entity_type: string;
  entity_id: string;
  workspace_location_id?: string;
  event_data: Record<string, unknown>;
  user_agent?: string;
  ip_address?: string;
  session_id?: string;
  timestamp: string;
  created_at: string;
}

export interface ServiceAvailability {
  id: string;
  workspace_location_id: string;
  service_type: ServiceType;
  day_of_week: number; // 0-6 (Sunday-Saturday)
  start_time: string;
  end_time: string;
  max_capacity: number;
  pricing_per_hour?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServiceBookingFormData {
  person_profile_id: string;
  service_type: ServiceType;
  booking_date: string;
  start_time: string;
  duration_minutes: number;
  booking_notes?: string;
  capacity_used?: number;
}

export interface AdvancedAnalytics {
  totalBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  noShowBookings: number;
  averageBookingDuration: number;
  popularServices: Array<{ service: ServiceType; count: number; revenue?: number }>;
  peakHours: Array<{ hour: number; bookings: number }>;
  locationUtilization: Array<{ location: string; utilization: number }>;
  revenueMetrics: {
    totalRevenue: number;
    averageRevenuePerBooking: number;
    monthlyGrowth: number;
  };
}

export interface ProspectPipelineData {
  totalProspects: number;
  activeProspects: number;
  convertedProspects: number;
  conversionRate: number;
  averageTimeToConversion: number;
  pipelineStages: Array<{
    stage: string;
    count: number;
    value?: number;
  }>;
  recentActivities: Array<{
    prospect_id: string;
    activity_type: string;
    activity_date: string;
    notes?: string;
  }>;
}