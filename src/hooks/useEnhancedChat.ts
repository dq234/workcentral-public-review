
import { useState, useCallback } from 'react';
import { ServiceRecommendation } from '@/types/sales';

interface ChatMessage {
  id: string;
  content: string;
  message_type: 'user' | 'assistant';
  created_at: string;
  session_id: string;
}

export const useEnhancedChat = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState<string>(`session_${Date.now()}`);
  const [recommendations, setRecommendations] = useState<ServiceRecommendation[]>([]);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);

  const sendMessage = useCallback(async (content: string) => {
    const userMessage: ChatMessage = {
      id: `msg_${Date.now()}`,
      content,
      message_type: 'user',
      created_at: new Date().toISOString(),
      session_id: sessionId
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Simulate AI response
      setTimeout(() => {
        const aiMessage: ChatMessage = {
          id: `msg_${Date.now()}_ai`,
          content: "I understand you're interested in our services. Let me help you find the best solution for your needs.",
          message_type: 'assistant',
          created_at: new Date().toISOString(),
          session_id: sessionId
        };
        setMessages(prev => [...prev, aiMessage]);
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error sending message:', error);
      setIsLoading(false);
    }
  }, [sessionId]);

  const acceptRecommendation = useCallback(async (recommendationId: string): Promise<boolean> => {
    try {
      console.log('Accepting recommendation:', recommendationId);
      return true;
    } catch (error) {
      console.error('Error accepting recommendation:', error);
      return false;
    }
  }, []);

  const rejectRecommendation = useCallback(async (recommendationId: string): Promise<boolean> => {
    try {
      console.log('Rejecting recommendation:', recommendationId);
      return true;
    } catch (error) {
      console.error('Error rejecting recommendation:', error);
      return false;
    }
  }, []);

  const refreshRecommendations = useCallback(async () => {
    setIsLoadingRecommendations(true);
    try {
      // No recommendation engine yet — return empty
      setRecommendations([]);
    } catch (error) {
      console.error('Error refreshing recommendations:', error);
    } finally {
      setIsLoadingRecommendations(false);
    }
  }, []);

  return {
    messages,
    isLoading,
    sessionId,
    recommendations,
    isLoadingRecommendations,
    sendMessage,
    acceptRecommendation,
    rejectRecommendation,
    refreshRecommendations
  };
};
