// LMS Types based on the database schema

// Enum types
export type CourseDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type CourseStatus = 'draft' | 'published' | 'archived';
export type LessonType = 'video' | 'text' | 'quiz' | 'assignment' | 'resource' | 'workshop';
export type EnrollmentStatus = 'active' | 'completed' | 'dropped' | 'pending';
export type AssessmentType = 'quiz' | 'exam' | 'assignment' | 'project';

// Workshop-specific types
export interface WorkshopDetails {
  start_time: Date;
  duration_minutes: number;
  max_attendees?: number;
  platform: string;
  meeting_link: string;
  timezone: string;
  description?: string;
  requires_registration: boolean;
}

export interface WorkshopRegistration {
  id: string;
  workshop_id: string;
  user_id: string;
  status: 'registered' | 'attended' | 'canceled' | 'no_show';
  registered_at: string;
  notes?: string;
}

// Course type
export interface Course {
  id: string;
  title: string;
  description?: string;
  instructor_id: string;
  thumbnail_url?: string;
  difficulty: CourseDifficulty;
  duration?: number; // in minutes
  price: number;
  is_featured: boolean;
  status: CourseStatus;
  tags?: string[];
  prerequisites?: string[];
  learning_objectives?: any[];
  created_at: string;
  updated_at: string;
  published_at?: string;
}

// Course Section type
export interface CourseSection {
  id: string;
  course_id: string;
  title: string;
  description?: string;
  position: number;
  created_at: string;
  updated_at: string;
}

// Lesson type
export interface Lesson {
  id: string;
  section_id: string;
  title: string;
  description?: string;
  content?: string;
  lesson_type: LessonType;
  media_url?: string;
  duration?: number; // in minutes
  position: number;
  is_free: boolean;
  created_at: string;
  updated_at: string;
}

// Enrollment type
export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: EnrollmentStatus;
  progress_percentage: number;
  enrolled_at: string;
  completed_at?: string;
  expiry_date?: string;
  notes?: string;
}

// Lesson Progress type
export interface LessonProgress {
  id: string;
  user_id: string;
  lesson_id: string;
  enrollment_id: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progress_percentage: number;
  last_position?: number; // for videos, track where user left off
  viewed_at?: string;
  completed_at?: string;
  notes?: string;
  time_spent?: number; // in seconds
  created_at: string;
  updated_at: string;
}

// Course Category type
export interface CourseCategory {
  id: string;
  name: string;
  description?: string;
  parent_id?: string;
  icon?: string;
  slug: string;
  created_at: string;
  updated_at: string;
}

// Course Review type
export interface CourseReview {
  id: string;
  user_id: string;
  course_id: string;
  rating: number;
  review_text?: string;
  created_at: string;
  updated_at: string;
}

// Payment and Subscription Types
export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  billing_cycle: 'monthly' | 'yearly';
  trial_days: number;
  features: string[];
  course_access_type: 'all' | 'specific' | 'limited';
  max_courses: number;
  specific_course_ids: string[];
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DiscountCode {
  id: string;
  code: string;
  name: string;
  description?: string;
  discount_type: 'fixed' | 'percentage';
  discount_value: number;
  max_discount_amount?: number;
  min_purchase_amount: number;
  applicable_to: 'all' | 'courses' | 'subscriptions';
  applicable_course_ids: string[];
  applicable_subscription_ids: string[];
  usage_limit?: number;
  usage_count: number;
  user_usage_limit: number;
  valid_from: string;
  valid_until?: string;
  active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface DiscountValidation {
  valid: boolean;
  message: string;
  discount_amount?: number;
  final_amount?: number;
  discount_code_id?: string;
}

// Form Values for Lesson
export interface LessonFormValues {
  title: string;
  description?: string;
  section_id: string;
  lesson_type: LessonType;
  position: number;
  is_free: boolean;
  duration?: number;
}
