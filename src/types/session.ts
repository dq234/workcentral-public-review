
export interface EnhancedSession {
  id: string;
  user_id: string;
  ip_address: string;
  user_agent: string;
  created_at: string;
  last_activity: string;
  expires_at: string;
  is_active: boolean;
  ended_at: string;
  session_token?: string;
}

export interface SessionActivity {
  id: string;
  session_id: string;
  activity_type: string;
  details: Record<string, any>;
  timestamp: string;
}
