
import { supabase } from '@/integrations/supabase/client';
import { AIResponse, ChatMessage } from '@/types/sales';

class AIChatService {
  async processMessage(content: string, messages: ChatMessage[]): Promise<AIResponse> {
    try {
      console.log('Processing message with enhanced AI:', content);
      
      // Get the current session ID from the last message
      const sessionId = messages.length > 0 ? messages[0].session_id : null;
      
      if (!sessionId) {
        throw new Error('No session ID available');
      }

      // Call the enhanced AI edge function
      const { data, error } = await supabase.functions.invoke('enhanced-chat-ai', {
        body: { 
          message: content,
          sessionId: sessionId
        }
      });

      if (error) {
        console.error('Enhanced AI function error:', error);
        throw error;
      }

      if (!data || !data.success) {
        throw new Error('Invalid response from AI service');
      }

      const response: AIResponse = {
        content: data.message,
        leadQuality: data.metadata?.leadQuality || 'medium',
        escalationRecommended: data.metadata?.escalationRecommended || false,
        requiresHumanAgent: data.metadata?.escalationRecommended || false,
        confidence: data.metadata?.confidence || 0.8,
        salesContext: {
          leadQuality: data.metadata?.leadQuality === 'high' ? 'hot' : 
                      data.metadata?.leadQuality === 'medium' ? 'warm' : 'cold',
          salesStage: data.metadata?.salesStage || 'awareness'
        }
      };
      
      return response;
    } catch (error) {
      console.error('Error processing enhanced AI message:', error);
      
      // Fallback to rule-based response
      return this.getFallbackResponse(content, messages);
    }
  }

  private getFallbackResponse(content: string, messages: ChatMessage[]): AIResponse {
    const lowerContent = content.toLowerCase();
    
    let responseContent = "Thank you for your message! I'm here to help you with our business services.";
    let leadQuality: 'high' | 'medium' | 'low' = 'low';
    let escalationRecommended = false;
    
    if (lowerContent.includes('business registration') || lowerContent.includes('register')) {
      responseContent = "I can help you with business registration! We offer comprehensive services including entity formation, EIN application, and compliance setup. What type of business are you looking to register?";
      leadQuality = 'medium';
    } else if (lowerContent.includes('virtual office') || lowerContent.includes('address')) {
      responseContent = "Our virtual office services provide you with a professional business address, mail handling, and phone answering services. Would you like to know more about our locations and pricing?";
      leadQuality = 'medium';
    } else if (lowerContent.includes('meeting room') || lowerContent.includes('conference')) {
      responseContent = "We have fully equipped meeting rooms available for hourly, daily, or monthly rental. They include video conferencing capabilities, whiteboards, and catering options. What size room do you need?";
      leadQuality = 'medium';
    } else if (lowerContent.includes('price') || lowerContent.includes('cost') || lowerContent.includes('pricing')) {
      leadQuality = 'high';
      escalationRecommended = true;
    }

    // Check for escalation keywords
    const escalationKeywords = ['speak to human', 'talk to agent', 'representative', 'manager', 'complex', 'urgent'];
    if (escalationKeywords.some(keyword => lowerContent.includes(keyword)) || messages.length > 8) {
      escalationRecommended = true;
    }

    return {
      content: responseContent,
      leadQuality,
      escalationRecommended,
      requiresHumanAgent: escalationRecommended,
      confidence: 0.6,
      salesContext: {
        leadQuality: leadQuality === 'high' ? 'hot' : leadQuality === 'medium' ? 'warm' : 'cold',
        salesStage: 'awareness'
      }
    };
  }

  async sendMessage(content: string, sessionId?: string): Promise<AIResponse> {
    try {
      let messages: ChatMessage[] = [];
      
      if (sessionId) {
        // Get previous messages for context
        const { data } = await supabase
          .from('chat_messages')
          .select('*')
          .eq('session_id', sessionId)
          .order('created_at', { ascending: true });

        messages = (data || []).map(msg => ({
          id: msg.id,
          content: msg.content,
          message_type: msg.message_type as 'user' | 'assistant',
          created_at: msg.created_at,
          session_id: msg.session_id,
          metadata: msg.metadata || {}
        }));
      }

      return this.processMessage(content, messages);
    } catch (error) {
      console.error('Error sending AI message:', error);
      return {
        content: "I'm sorry, I'm having trouble right now. Let me connect you with a human agent.",
        confidence: 0.1,
        escalationRecommended: true,
        requiresHumanAgent: true
      };
    }
  }
}

export const aiChatService = new AIChatService();
