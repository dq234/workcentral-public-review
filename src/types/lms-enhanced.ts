
// Enhanced LMS Types with new features from the database schema
import { Lesson } from '@/types/lms';

export type PaymentGateway = 'stripe' | 'paystack' | 'flutterwave';
export type PurchaseStatus = 'pending' | 'completed' | 'failed' | 'refunded';
export type WorkshopStatus = 'scheduled' | 'live' | 'completed' | 'cancelled';
export type AttendanceStatus = 'registered' | 'attended' | 'no_show' | 'cancelled';
export type MeetingPlatform = 'zoom' | 'jitsi' | 'twilio';
export type PriceType = 'one_time' | 'subscription' | 'bundle';
export type DiscountType = 'percentage' | 'fixed';
export type BillingPeriod = 'monthly' | 'yearly' | 'lifetime';

// Course Pricing
export interface CoursePricing {
  id: string;
  course_id: string;
  price_type: PriceType;
  amount: number;
  currency: string;
  billing_period?: BillingPeriod;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Course Coupons
export interface CourseCoupon {
  id: string;
  code: string;
  discount_type: DiscountType;
  discount_value: number;
  course_id?: string;
  max_uses?: number;
  current_uses: number;
  valid_from: string;
  valid_until?: string;
  is_active: boolean;
  created_by: string;
  created_at: string;
}

// Course Purchases
export interface CoursePurchase {
  id: string;
  user_id: string;
  course_id: string;
  amount: number;
  currency: string;
  payment_gateway: PaymentGateway;
  payment_reference: string;
  coupon_id?: string;
  status: PurchaseStatus;
  invoice_number?: string;
  created_at: string;
  completed_at?: string;
}

// Workshop Management
export interface Workshop {
  id: string;
  course_id?: string;
  lesson_id?: string;
  title: string;
  description?: string;
  instructor_id: string;
  scheduled_at: string;
  duration_minutes: number;
  max_attendees?: number;
  meeting_platform: MeetingPlatform;
  meeting_link?: string;
  meeting_id?: string;
  status: WorkshopStatus;
  recording_url?: string;
  created_at: string;
  updated_at: string;
}

// Workshop Attendance
export interface WorkshopAttendance {
  id: string;
  workshop_id: string;
  user_id: string;
  enrollment_id?: string;
  status: AttendanceStatus;
  joined_at?: string;
  left_at?: string;
  engagement_score?: number;
  created_at: string;
}

// Course Certificates
export interface CourseCertificate {
  id: string;
  user_id: string;
  course_id: string;
  enrollment_id: string;
  certificate_template_id?: string;
  certificate_number: string;
  issued_at: string;
  verification_url?: string;
  pdf_url?: string;
  metadata: Record<string, any>;
  is_revoked: boolean;
  created_at: string;
}

// Certificate Templates
export interface CertificateTemplate {
  id: string;
  name: string;
  course_id?: string;
  html_template: string;
  css_styles?: string;
  is_default: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

// Learning Paths
export interface LearningPath {
  id: string;
  name: string;
  description?: string;
  courses: string[];
  prerequisite_paths?: string[];
  estimated_duration?: number;
  created_by: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Assessment Questions (enhanced from basic types)
export interface AssessmentQuestion {
  id: string;
  assessment_id: string;
  question_text: string;
  question_type: 'multiple_choice' | 'true_false' | 'short_answer' | 'essay' | 'code' | 'file_upload';
  options?: Record<string, any>;
  correct_answer?: Record<string, any>;
  points: number;
  explanation?: string;
  position: number;
  created_at: string;
  updated_at: string;
}

// Webhook Configuration
export interface WebhookEndpoint {
  id: string;
  workspace_id?: string;
  name: string;
  url: string;
  events: string[];
  secret_key?: string;
  is_active: boolean;
  created_by: string;
  created_at: string;
  last_triggered?: string;
}

// Webhook Deliveries
export interface WebhookDelivery {
  id: string;
  webhook_endpoint_id: string;
  event_type: string;
  payload: Record<string, any>;
  response_status?: number;
  response_body?: string;
  delivered_at: string;
  retry_count: number;
}

// Enhanced Lesson with new fields
export interface EnhancedLesson extends Lesson {
  unlock_at?: string;
  prerequisite_lessons?: string[];
  estimated_duration?: number;
}

// Form data types for UI
export interface WorkshopFormData {
  title: string;
  description?: string;
  course_id?: string;
  lesson_id?: string;
  scheduled_at: string;
  duration_minutes: number;
  max_attendees?: number;
  meeting_platform: MeetingPlatform;
}

export interface CouponFormData {
  code: string;
  discount_type: DiscountType;
  discount_value: number;
  course_id?: string;
  max_uses?: number;
  valid_from: string;
  valid_until?: string;
}

export interface PricingFormData {
  price_type: PriceType;
  amount: number;
  currency: string;
  billing_period?: BillingPeriod;
}
