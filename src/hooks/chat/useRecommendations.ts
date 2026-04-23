
import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ServiceRecommendation } from '@/types/sales';

export const useRecommendations = () => {
  const [recommendations, setRecommendations] = useState<ServiceRecommendation[]>([]);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);

  const refreshRecommendations = useCallback(async (sessionId?: string) => {
    if (!sessionId) return;
    
    setIsLoadingRecommendations(true);
    try {
      const { data, error } = await supabase
        .from('ai_service_recommendations')
        .select('*')
        .eq('session_id', sessionId)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Type cast the database response to match our ServiceRecommendation interface
      const typedRecommendations: ServiceRecommendation[] = (data || []).map(item => ({
        id: item.id,
        service_type: item.service_type,
        title: item.service_type,
        description: 'AI-generated recommendation based on your conversation',
        confidence_score: 0.8, // Default confidence
        reasoning: 'Generated from conversation context',
        created_at: item.created_at,
        status: item.status as 'pending' | 'accepted' | 'rejected',
        metadata: (item.recommendation_data && typeof item.recommendation_data === 'object') 
          ? item.recommendation_data as { [key: string]: any }
          : {}
      }));
      
      setRecommendations(typedRecommendations);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setIsLoadingRecommendations(false);
    }
  }, []);

  const acceptRecommendation = useCallback(async (recommendationId: string) => {
    try {
      const { error } = await supabase
        .from('ai_service_recommendations')
        .update({ status: 'accepted' })
        .eq('id', recommendationId);

      if (error) throw error;
      
      setRecommendations(prev => 
        prev.filter(rec => rec.id !== recommendationId)
      );
      return true;
    } catch (error) {
      console.error('Error accepting recommendation:', error);
      return false;
    }
  }, []);

  const rejectRecommendation = useCallback(async (recommendationId: string) => {
    try {
      const { error } = await supabase
        .from('ai_service_recommendations')
        .update({ status: 'rejected' })
        .eq('id', recommendationId);

      if (error) throw error;
      
      setRecommendations(prev => 
        prev.filter(rec => rec.id !== recommendationId)
      );
      return true;
    } catch (error) {
      console.error('Error rejecting recommendation:', error);
      return false;
    }
  }, []);

  return {
    recommendations,
    isLoadingRecommendations,
    refreshRecommendations,
    acceptRecommendation,
    rejectRecommendation
  };
};
