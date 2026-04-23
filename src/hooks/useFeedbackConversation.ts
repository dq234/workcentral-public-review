import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { trackEvent } from '@/lib/analytics';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ExtractedFeedbackData {
  // Phase 1: Service Context & Resource Details
  serviceType?: string;
  locationId?: string;
  locationName?: string;
  resourceId?: string; // Specific room/suite ID
  resourceName?: string; // Room name or suite number
  resourceType?: 'meeting_room' | 'office_suite' | 'coworking_desk' | 'training_room' | 'other';
  serviceDate?: string; // Date of service experience
  
  // Phase 1: Persona Classification
  personType?: 'new_prospect' | 'current_client' | 'existing_member' | 'past_user';
  companyName?: string;
  industry?: string;
  businessStage?: 'startup' | 'growth' | 'established' | 'enterprise';
  
  // Phase 1: Contact Information
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  preferredContactMethod?: 'email' | 'phone' | 'whatsapp' | 'none';
  
  // Existing fields
  overallRating?: number;
  specificRatings?: Record<string, number>;
  positiveAspects?: string[];
  improvements?: string[];
  recommendationLikelihood?: number;
  detailedComments?: string;
}

interface ConversationState {
  conversationHistory: Message[];
  extractedData: ExtractedFeedbackData;
  phase: 'introduction' | 'rating' | 'experience_details' | 'improvements' | 'contact_info' | 'summary' | 'completed';
  sessionId: string;
}

// Normalize service type to match database constraints
function normalizeServiceType(serviceType?: string): string {
  if (!serviceType) return 'general_inquiry';
  
  const normalized = serviceType.toLowerCase().trim();
  
  // Valid values from database constraint
  const validValues = [
    'workspace_booking', 'training_services', 'recruitment_services',
    'private_office', 'shared_spaces', 'virtual_office', 'meeting_rooms',
    'business_formation', 'digital_tools', 'general_inquiry'
  ];
  
  // If already valid, return as-is
  if (validValues.includes(normalized)) {
    return normalized;
  }
  
  // Map common variations to correct values
  const mapping: Record<string, string> = {
    'meeting_room': 'meeting_rooms',
    'meeting room': 'meeting_rooms',
    'training': 'training_services',
    'business_registration': 'business_formation',
    'business registration': 'business_formation',
    'hr_recruitment': 'recruitment_services',
    'recruitment': 'recruitment_services',
    'office_suite': 'private_office',
    'office suite': 'private_office',
    'coworking': 'shared_spaces',
    'shared_space': 'shared_spaces',
    'digital_tool': 'digital_tools',
    'workspace': 'workspace_booking',
  };
  
  return mapping[normalized] || 'general_inquiry';
}

export const useFeedbackConversation = () => {
  const [conversationState, setConversationState] = useState<ConversationState>({
    conversationHistory: [],
    extractedData: {},
    phase: 'introduction',
    sessionId: crypto.randomUUID()
  });
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = useCallback(async (message: string) => {
    setIsLoading(true);
    
    try {
      // Add user message to history (unless it's the initial AI greeting)
      const isUserMessage = conversationState.conversationHistory.length > 0 || message.length < 200;
      
      if (isUserMessage) {
        setConversationState(prev => ({
          ...prev,
          conversationHistory: [
            ...prev.conversationHistory,
            { role: 'user', content: message, timestamp: new Date() }
          ]
        }));
      }

      // Call the edge function
      const { data, error } = await supabase.functions.invoke('feedback-chat-ai', {
        body: {
          message: isUserMessage ? message : undefined,
          sessionId: conversationState.sessionId,
          conversationHistory: conversationState.conversationHistory,
          extractedData: conversationState.extractedData,
          phase: conversationState.phase
        }
      });

      if (error) throw error;

      // Update state with AI response and extracted data
      setConversationState(prev => ({
        ...prev,
        conversationHistory: [
          ...prev.conversationHistory,
          { role: 'assistant', content: data.message, timestamp: new Date() }
        ],
        extractedData: { ...prev.extractedData, ...data.extractedData },
        phase: data.nextPhase || prev.phase
      }));

      // Track conversation progress
      await trackEvent('feedback_chat_interaction', {
        sessionId: conversationState.sessionId,
        phase: conversationState.phase,
        messageCount: conversationState.conversationHistory.length
      });

    } catch (error) {
      console.error('Error in feedback conversation:', error);
      
      // Add error message to conversation
      setConversationState(prev => ({
        ...prev,
        conversationHistory: [
          ...prev.conversationHistory,
          {
            role: 'assistant',
            content: "I apologize, but I'm having trouble processing that. Could you please try again?",
            timestamp: new Date()
          }
        ]
      }));
    } finally {
      setIsLoading(false);
    }
  }, [conversationState]);

  const saveToDatabase = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      // Prepare feedback data with proper fallbacks
      const feedbackData = {
        conversationHistory: conversationState.conversationHistory,
        extractedData: conversationState.extractedData,
        detailedComments: conversationState.extractedData.detailedComments,
        specificRatings: conversationState.extractedData.specificRatings,
        feedbackMethod: 'chat',
        sessionId: conversationState.sessionId,
        completedAt: new Date().toISOString()
      };

      // Save feedback to database with Phase 1 enhancements
      const insertData = {
        service_type: normalizeServiceType(conversationState.extractedData.serviceType),
        location_id: conversationState.extractedData.locationId || null,
        feedback_stage: 'post_service',
        user_id: user?.id || null,
        overall_rating: conversationState.extractedData.overallRating || null,
        likelihood_recommend: conversationState.extractedData.recommendationLikelihood || null,
        positive_feedback: conversationState.extractedData.positiveAspects?.join(', ') || null,
        improvement_suggestions: conversationState.extractedData.improvements?.join(', ') || null,
        contact_email: conversationState.extractedData.contactEmail || null,
        person_type: mapPersonType(conversationState.extractedData.personType),
        submission_method: 'chat',
        feedback_data: {
          ...feedbackData,
          // Phase 1: Service Context
          resourceId: conversationState.extractedData.resourceId,
          resourceName: conversationState.extractedData.resourceName,
          resourceType: conversationState.extractedData.resourceType,
          locationName: conversationState.extractedData.locationName,
          serviceDate: conversationState.extractedData.serviceDate,
          // Phase 1: Persona
          companyName: conversationState.extractedData.companyName,
          industry: conversationState.extractedData.industry,
          businessStage: conversationState.extractedData.businessStage,
          // Phase 1: Contact
          contactName: conversationState.extractedData.contactName,
          contactPhone: conversationState.extractedData.contactPhone,
          preferredContactMethod: conversationState.extractedData.preferredContactMethod
        } as any
      };

      // For anonymous users, don't use .select() since they can't read back their own submission
      // due to RLS policies. Just insert and get the error status.
      const { error } = user?.id 
        ? await supabase.from('service_feedback').insert([insertData]).select()
        : await supabase.from('service_feedback').insert([insertData]);

      if (error) {
        console.error('Database insert error:', error);
        throw new Error(`Failed to save feedback: ${error.message}`);
      }

      // For authenticated users, we have the data. For anonymous, we just know it succeeded.
      const feedbackId = crypto.randomUUID(); // Generate a client-side ID for tracking

      // Track completion
      await trackEvent('feedback_chat_completed', {
        sessionId: conversationState.sessionId,
        messageCount: conversationState.conversationHistory.length,
        overallRating: conversationState.extractedData.overallRating
      });

      // Send feedback emails (thank you + team notifications)
      try {
        await supabase.functions.invoke('send-feedback-emails', {
          body: {
            feedbackId: feedbackId,
            customerEmail: conversationState.extractedData.contactEmail,
            customerName: conversationState.extractedData.contactName,
            serviceType: conversationState.extractedData.serviceType,
            overallRating: conversationState.extractedData.overallRating,
            positiveAspects: conversationState.extractedData.positiveAspects,
            improvements: conversationState.extractedData.improvements,
            detailedComments: conversationState.extractedData.detailedComments,
            conversationHistory: conversationState.conversationHistory
          }
        });
        console.log('Feedback emails sent successfully');
      } catch (emailError) {
        console.error('Error sending feedback emails:', emailError);
        // Don't throw - email failure shouldn't prevent feedback submission success
      }

      // Update phase to completed
      setConversationState(prev => ({
        ...prev,
        phase: 'completed'
      }));

    } catch (error) {
      console.error('Error saving feedback:', error);
      throw error;
    }
  }, [conversationState]);

  const reset = useCallback(() => {
    setConversationState({
      conversationHistory: [],
      extractedData: {},
      phase: 'introduction',
      sessionId: crypto.randomUUID()
    });
  }, []);

  return {
    conversationState,
    isLoading,
    sendMessage,
    saveToDatabase,
    reset
  };
};

// Map enhanced persona types to database enum
function mapPersonType(personType?: string): 'prospect' | 'client' | 'member' | 'visitor' | 'unknown' {
  if (!personType) return 'visitor';
  
  const mapping: Record<string, 'prospect' | 'client' | 'member' | 'visitor'> = {
    'new_prospect': 'prospect',
    'current_client': 'client',
    'existing_member': 'member',
    'past_user': 'client'
  };
  
  return mapping[personType] || 'visitor';
}
