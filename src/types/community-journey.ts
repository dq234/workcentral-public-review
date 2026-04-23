/**
 * Community Journey & Experience Map Types
 * Tracks user progression through coworking → community → expansion
 */

export type CommunityStage = 'first_visit' | 'repeat_usage' | 'member' | 'expansion';

export interface OnboardingChecklistItem {
  id: string;
  label: string;
  description: string;
  completed: boolean;
  action?: string; // Route or action to take
  icon: string;
  priority: number;
}

export interface MembershipUpgradePrompt {
  id: string;
  trigger: string;
  title: string;
  description: string;
  savings_percent?: number;
  benefits: string[];
  cta_text: string;
  cta_action: string;
}

export interface CommunityEngagementSignal {
  signal_type: 'pass_purchase' | 'check_in' | 'event_attendance' | 'profile_complete' | 'post_created' | 'connection_made';
  count: number;
  last_occurred: string;
}

export interface UserCommunityJourney {
  user_id: string;
  current_stage: CommunityStage;
  stage_entered_at: string;
  
  // Engagement metrics
  total_pass_purchases: number;
  total_check_ins: number;
  total_events_attended: number;
  total_posts_created: number;
  total_connections: number;
  
  // Onboarding
  onboarding_started_at?: string;
  onboarding_completed_at?: string;
  onboarding_progress: number; // 0-100
  
  // Conversion
  membership_prompt_shown_count: number;
  membership_prompt_last_shown?: string;
  
  // Activity
  last_activity_at: string;
  days_since_last_activity: number;
}

export interface MemberBenefit {
  id: string;
  category: 'access' | 'community' | 'perks' | 'services';
  title: string;
  description: string;
  icon: string;
  enabled: boolean;
  action?: string;
}

export interface PartnerPerk {
  id: string;
  partner_name: string;
  logo_url?: string;
  offer_title: string;
  offer_description: string;
  discount_percent?: number;
  promo_code?: string;
  valid_until?: string;
  category: string;
}
