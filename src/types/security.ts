
export interface SecurityEvent {
  id: string;
  event_type: string;
  user_id?: string;
  ip_address?: string;
  user_agent?: string;
  event_data?: Record<string, any>;
  severity: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
  resolved?: boolean;
}

export interface SecurityIncident {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  assigned_to?: string;
  created_at: string;
  updated_at: string;
  resolved_at?: string;
  resolution_notes?: string;
}

export interface ThreatDetection {
  id: string;
  threat_type: string;
  confidence_score: number;
  details: Record<string, any>;
  status: 'detected' | 'investigating' | 'mitigated' | 'false_positive';
  created_at: string;
  updated_at: string;
}
