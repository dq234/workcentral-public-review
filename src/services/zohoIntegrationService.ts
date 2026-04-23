
import { supabase } from '@/integrations/supabase/client';
import { ServiceRecommendation } from '@/types/sales';

interface EscalationData {
  reason: string;
  context?: any;
  leadQuality?: 'high' | 'medium' | 'low';
}

class ZohoIntegrationService {
  async escalateToHuman(sessionId: string, data: EscalationData) {
    try {
      console.log('Escalating to human agent:', { sessionId, data });
      
      // Update chat session to indicate human escalation needed
      const { error: sessionError } = await supabase
        .from('chat_sessions')
        .update({
          needs_human_agent: true,
          status: 'waiting',
          human_agent_notes: data.reason
        })
        .eq('id', sessionId);

      if (sessionError) throw sessionError;

      // Log the escalation event
      const { error: logError } = await supabase
        .from('analytics_events')
        .insert({
          event_type: 'human_escalation',
          session_id: sessionId,
          event_data: {
            reason: data.reason,
            context: data.context,
            lead_quality: data.leadQuality,
            timestamp: new Date().toISOString()
          }
        });

      if (logError) throw logError;

      // In a real implementation, this would integrate with Zoho SalesIQ API
      // to trigger human agent assignment
      if (typeof window !== 'undefined' && (window as any).$zoho?.salesiq) {
        try {
          // Trigger Zoho SalesIQ human handover
          (window as any).$zoho.salesiq.visitor.question(data.reason);
          console.log('Zoho SalesIQ handover triggered');
        } catch (zohoError) {
          console.warn('Zoho SalesIQ handover failed:', zohoError);
        }
      }

      return true;
    } catch (error) {
      console.error('Error escalating to human:', error);
      return false;
    }
  }

  async syncLeadData(sessionId: string, leadData: any) {
    try {
      console.log('Syncing lead data to Zoho:', { sessionId, leadData });
      
      // Store lead data locally
      const { error } = await supabase
        .from('analytics_events')
        .insert({
          event_type: 'lead_sync',
          session_id: sessionId,
          event_data: {
            lead_data: leadData,
            timestamp: new Date().toISOString()
          }
        });

      if (error) throw error;

      // In a real implementation, sync with Zoho CRM API
      return true;
    } catch (error) {
      console.error('Error syncing lead data:', error);
      return false;
    }
  }

  async updateServiceRecommendations(sessionId: string, recommendations: ServiceRecommendation[]) {
    try {
      // Update recommendations in Zoho system
      console.log('Updating service recommendations in Zoho:', recommendations);
      
      // Store recommendation updates - convert recommendations to plain objects
      const recommendationsData = recommendations.map(rec => ({
        id: rec.id,
        service_type: rec.service_type,
        title: rec.title,
        description: rec.description,
        confidence_score: rec.confidence_score,
        reasoning: rec.reasoning,
        created_at: rec.created_at,
        status: rec.status,
        metadata: rec.metadata || {}
      }));

      const { error } = await supabase
        .from('analytics_events')
        .insert({
          event_type: 'recommendations_update',
          session_id: sessionId,
          event_data: {
            recommendations: recommendationsData,
            timestamp: new Date().toISOString()
          }
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error updating service recommendations:', error);
      return false;
    }
  }
}

export const zohoIntegrationService = new ZohoIntegrationService();
