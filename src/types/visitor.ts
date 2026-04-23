export interface Visitor {
  id: string;
  visitor_token: string;
  first_seen_at: string;
  last_seen_at: string;
  visit_count: number;
  is_bot: boolean;
  created_at: string;
  metadata: Record<string, any>;
}

export interface VisitorSession {
  id: string;
  visitor_id: string;
  session_start: string;
  session_end: string | null;
  is_active: boolean;
  device_info: {
    browser?: string;
    os?: string;
    platform?: string;
  } | Record<string, any>;
  location: {
    city?: string;
    country?: string;
    region?: string;
  } | Record<string, any>;
  referrer?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  engagement_score?: number;
  current_page?: string;
  created_at: string;
  updated_at: string;
  lead_score?: number;
  lead_category?: string;
  is_closed?: boolean;
}

export interface VisitorEvent {
  id: string;
  visitor_id: string;
  event_type: string;
  event_data?: Record<string, any>;
  created_at: string;
  session_id?: string;
}

export interface VisitorPageView {
  id: string;
  visitor_id: string;
  page_path: string;
  page_title?: string;
  time_spent?: number;
  created_at: string;
}

export interface ChatConversation {
  id: string;
  visitor_id: string;
  status: string;
  started_at: string;
  ended_at: string | null;
  agent_id?: string;
  created_at: string;
  ai_enabled?: boolean;
  metadata?: Record<string, any>;
}

export interface ChatMessage {
  id: string;
  session_id: string;
  content: string;
  message_type: string;
  sender_type?: string;
  sender_id?: string;
  created_at: string;
  metadata?: Record<string, any>;
}

export interface UseVisitorTracking {
  visitor: Visitor | null;
  isLoading: boolean;
  error: Error | null;
  initializeVisitorTracking: () => Promise<void>;
  trackPageView: (pagePath: string, pageTitle?: string) => Promise<void>;
  trackEvent: (eventType: string, eventData?: Record<string, any>) => Promise<void>;
  updateCurrentPage: (pagePath: string) => Promise<void>;
}

export type LeadCategory = 'hot' | 'warm' | 'cold' | 'unknown';
