
export interface ChatMessage {
  id: string;
  message_type: 'user' | 'ai' | 'system' | 'human_agent';
  content: string;
  metadata?: Record<string, any>;
  created_at: string;
  session_id: string;
}

export interface ChatSession {
  id: string;
  visitor_id: string;
  status: 'active' | 'ended' | 'waiting';
  started_at: string;
  ended_at?: string;
  assigned_agent_id?: string;
  needs_human_agent: boolean;
  human_agent_notes?: string;
  metadata?: Record<string, any>;
  is_typing: boolean;
  typing_user_id?: string;
}

export interface ChatWidgetSettings {
  theme: {
    primaryColor: string;
    secondaryColor: string;
    textColor: string;
    backgroundColor: string;
  };
  position: 'bottom-right' | 'bottom-left';
  welcomeMessage: string;
  offlineMessage: string;
  displayName: string;
  enabled: boolean;
}

export interface Visitor {
  id: string;
  visitor_token: string;
  first_seen_at: string;
  last_seen_at: string;
  visit_count: number;
  metadata?: Record<string, any>;
}
