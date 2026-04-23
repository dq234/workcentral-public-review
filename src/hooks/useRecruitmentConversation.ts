import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { RecruitmentSurveyData } from '@/types/recruitment';

interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ConversationState {
  phase: 'introduction' | 'role_discovery' | 'skills_requirements' | 'compensation' | 
         'hiring_process' | 'culture_fit' | 'challenges_goals' | 'summary';
  extractedData: Partial<RecruitmentSurveyData>;
  completionPercentage: number;
  missingFields: string[];
  conversationHistory: ConversationMessage[];
  isComplete: boolean;
}

export const useRecruitmentConversation = () => {
  const [conversationState, setConversationState] = useState<ConversationState>({
    phase: 'introduction',
    extractedData: {},
    completionPercentage: 0,
    missingFields: [],
    conversationHistory: [],
    isComplete: false
  });

  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(`recruitment_${Date.now()}`);

  const sendMessage = useCallback(async (message: string) => {
    if (!message.trim()) return;

    setIsLoading(true);

    // Add user message to history
    const userMessage: ConversationMessage = {
      role: 'user',
      content: message,
      timestamp: new Date()
    };

    const updatedHistory = [...conversationState.conversationHistory, userMessage];

    setConversationState(prev => ({
      ...prev,
      conversationHistory: updatedHistory
    }));

    try {
      // Call the recruitment-chat-ai edge function with complete history
      const { data, error } = await supabase.functions.invoke('recruitment-chat-ai', {
        body: {
          message,
          conversationHistory: updatedHistory.map(msg => ({
            role: msg.role,
            content: msg.content
          })),
          extractedData: conversationState.extractedData,
          phase: conversationState.phase
        }
      });

      if (error) {
        // Check for specific error codes
        if (error.message?.includes('402') || error.message?.includes('Payment Required')) {
          toast.error('AI usage limit reached', {
            description: 'Please upgrade your plan to continue using AI features'
          });
          throw error;
        }
        if (error.message?.includes('429') || error.message?.includes('Too Many Requests')) {
          toast.error('Rate limit reached', {
            description: 'Please wait a moment before sending another message'
          });
          throw error;
        }
        throw error;
      }

      // Add AI response to history
      const aiMessage: ConversationMessage = {
        role: 'assistant',
        content: data.message,
        timestamp: new Date()
      };

      setConversationState(prev => ({
        phase: data.phase,
        extractedData: data.extractedData,
        completionPercentage: data.completionPercentage,
        missingFields: data.missingFields || [],
        conversationHistory: [...prev.conversationHistory, aiMessage],
        isComplete: data.phase === 'summary' && data.completionPercentage >= 90
      }));

    } catch (error: any) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message', {
        description: error.message || 'Please try again'
      });

      // Add error message to conversation
      const errorMessage: ConversationMessage = {
        role: 'assistant',
        content: "I'm having trouble processing that. Could you try rephrasing?",
        timestamp: new Date()
      };

      setConversationState(prev => ({
        ...prev,
        conversationHistory: [...prev.conversationHistory, errorMessage]
      }));
    } finally {
      setIsLoading(false);
    }
  }, [conversationState]);

  const saveToDatabase = useCallback(async () => {
    try {
      const { extractedData } = conversationState;
      
      // Validate required email field
      if (!extractedData.email) {
        toast.error('Email is required to save survey');
        throw new Error('Email is required');
      }
      
      console.log('Saving recruitment survey data:', extractedData);

      // Insert data into correct schema format (survey_data is JSONB)
      const { data, error } = await supabase
        .from('recruitment_surveys')
        .insert({
          email: extractedData.email,
          survey_data: extractedData,  // All data as JSON object
          ai_recommendations: null      // Will be populated later by recommendation engine
        })
        .select()
        .single();

      if (error) {
        console.error('Database insert error:', error);
        throw error;
      }

      console.log('Survey saved successfully:', data);
      toast.success('Survey completed!', {
        description: 'Your recruitment requirements have been saved.'
      });
      
      setConversationState(prev => ({
        ...prev,
        isComplete: true
      }));

      return data;
    } catch (error: any) {
      console.error('Error saving survey:', error);
      toast.error('Failed to save survey', {
        description: error.message
      });
      throw error;
    }
  }, [conversationState, sessionId]);

  const reset = useCallback(() => {
    setConversationState({
      phase: 'introduction',
      extractedData: {},
      completionPercentage: 0,
      missingFields: [],
      conversationHistory: [],
      isComplete: false
    });
  }, []);

  return {
    conversationState,
    isLoading,
    sendMessage,
    saveToDatabase,
    reset,
    sessionId
  };
};
