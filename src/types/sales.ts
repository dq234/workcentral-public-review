
export interface AIResponse {
  content: string;
  context?: any;
  salesContext?: SalesContext;
  escalationRecommended?: boolean;
  escalationReason?: string;
  leadQuality?: 'high' | 'medium' | 'low';
  nextAction?: string;
  confidence?: number;
  requiresHumanAgent?: boolean;
}

export interface SalesContext {
  businessType?: string;
  industry?: string;
  location?: string;
  serviceInterests?: string[];
  budget?: string;
  timeline?: string;
  companySize?: string;
  leadSource?: string;
  leadQuality?: 'hot' | 'warm' | 'cold';
  salesStage?: string;
}

export interface ChatMessage {
  id: string;
  content: string;
  message_type: 'user' | 'assistant';
  created_at: string;
  session_id: string;
  metadata?: any;
}

export interface ServiceRecommendation {
  id: string;
  service_type: string;
  title: string;
  description: string;
  confidence_score: number;
  reasoning: string;
  created_at: string;
  status: 'pending' | 'accepted' | 'rejected';
  metadata?: {
    details?: {
      price?: number;
      location?: string;
      duration?: string;
      features?: string[];
    };
    [key: string]: any;
  };
}

export interface SalesInsights {
  leadQuality: 'high' | 'medium' | 'low';
  duration: number;
  userMessageCount: number;
  interestedServices: string[];
  conversionProbability: number;
}
