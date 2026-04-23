
import { supabase } from '@/integrations/supabase/client';
import { ServiceRecommendation, SalesInsights } from '@/types/sales';

interface InteractionData {
  userMessage: string;
  aiResponse: string;
  leadQuality?: 'high' | 'medium' | 'low';
  escalationRecommended?: boolean;
}

class SalesAnalyticsService {
  async trackInteraction(sessionId: string, data: InteractionData) {
    try {
      // Store interaction analytics
      const { error } = await supabase
        .from('analytics_events')
        .insert({
          event_type: 'chat_interaction',
          session_id: sessionId,
          event_data: {
            user_message: data.userMessage,
            ai_response: data.aiResponse,
            lead_quality: data.leadQuality,
            escalation_recommended: data.escalationRecommended,
            timestamp: new Date().toISOString()
          }
        });

      if (error) throw error;
      
      console.log('Interaction tracked successfully');
    } catch (error) {
      console.error('Error tracking interaction:', error);
    }
  }

  async getRealTimeInsights(sessionId: string): Promise<SalesInsights> {
    try {
      const { data: events, error } = await supabase
        .from('analytics_events')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Calculate insights from events
      const chatEvents = events?.filter(e => e.event_type === 'chat_interaction') || [];
      const userMessageCount = chatEvents.length;
      
      // Calculate session duration
      const sessionStart = events?.[events.length - 1]?.created_at;
      const sessionEnd = events?.[0]?.created_at;
      const duration = sessionStart && sessionEnd 
        ? Math.round((new Date(sessionEnd).getTime() - new Date(sessionStart).getTime()) / 1000 / 60)
        : 0;

      // Assess lead quality based on engagement
      let leadQuality: 'high' | 'medium' | 'low' = 'low';
      if (userMessageCount > 5 || duration > 10) leadQuality = 'high';
      else if (userMessageCount > 2 || duration > 5) leadQuality = 'medium';

      // Extract interested services from chat content
      const interestedServices: string[] = [];
      chatEvents.forEach(event => {
        const eventData = event.event_data as any;
        const message = eventData?.user_message?.toLowerCase() || '';
        if (message.includes('business registration')) interestedServices.push('business_registration');
        if (message.includes('virtual office')) interestedServices.push('virtual_office');
        if (message.includes('meeting room')) interestedServices.push('meeting_room');
        if (message.includes('coworking')) interestedServices.push('coworking_space');
      });

      // Calculate conversion probability
      let conversionProbability = 0.1; // Base probability
      if (leadQuality === 'high') conversionProbability = 0.7;
      else if (leadQuality === 'medium') conversionProbability = 0.4;
      
      // Boost probability based on interested services
      if (interestedServices.length > 0) {
        conversionProbability += interestedServices.length * 0.1;
      }
      
      conversionProbability = Math.min(conversionProbability, 0.95); // Cap at 95%

      return {
        leadQuality,
        duration,
        userMessageCount,
        interestedServices: [...new Set(interestedServices)], // Remove duplicates
        conversionProbability
      };
    } catch (error) {
      console.error('Error getting real-time insights:', error);
      return {
        leadQuality: 'low',
        duration: 0,
        userMessageCount: 0,
        interestedServices: [],
        conversionProbability: 0.1
      };
    }
  }

  async generateRecommendations(sessionId: string, context: any): Promise<ServiceRecommendation[]> {
    try {
      // Generate AI-based service recommendations
      const recommendations: ServiceRecommendation[] = [];
      
      // Simple logic based on context keywords
      if (context.businessType?.includes('startup') || context.serviceInterests?.includes('business_registration')) {
        recommendations.push({
          id: `rec-${Date.now()}-1`,
          service_type: 'business_registration',
          title: 'Business Registration Service',
          description: 'Complete business registration assistance for startups',
          confidence_score: 0.9,
          reasoning: 'User mentioned startup/business registration interest',
          created_at: new Date().toISOString(),
          status: 'pending',
          metadata: {
            details: {
              price: 50000,
              duration: '2-3 weeks',
              features: ['EIN Application', 'Articles of Incorporation', 'Operating Agreement']
            }
          }
        });
      }

      if (context.location && context.serviceInterests?.includes('virtual_office')) {
        recommendations.push({
          id: `rec-${Date.now()}-2`,
          service_type: 'virtual_office',
          title: 'Virtual Office Solution',
          description: 'Professional business address and mail handling',
          confidence_score: 0.8,
          reasoning: 'User interested in virtual office services',
          created_at: new Date().toISOString(),
          status: 'pending',
          metadata: {
            details: {
              price: 25000,
              location: 'Victoria Island, Lagos',
              duration: 'Monthly subscription',
              features: ['Business Address', 'Mail Forwarding', 'Phone Answering']
            }
          }
        });
      }

      // Store recommendations in database
      for (const rec of recommendations) {
        await supabase
          .from('ai_service_recommendations')
          .insert({
            session_id: sessionId,
            service_type: rec.service_type,
            recommendation_data: rec as any, // Cast to satisfy Json type
            status: 'pending'
          });
      }

      return recommendations;
    } catch (error) {
      console.error('Error generating recommendations:', error);
      return [];
    }
  }

  async getSessionAnalytics(sessionId: string) {
    try {
      const { data, error } = await supabase
        .from('analytics_events')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching session analytics:', error);
      return [];
    }
  }
}

export const salesAnalyticsService = new SalesAnalyticsService();
