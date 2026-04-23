import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AIRecommendation {
  id: string;
  client_project_id: string;
  candidate_id?: string;
  recommendation_type: 'perfect_match' | 'good_fit' | 'potential' | 'alternative';
  match_score: number;
  ai_reasoning: string;
  key_strengths: string[];
  potential_concerns: string[];
  market_insights: {
    salary_expectation?: string;
    availability?: string;
    competition_level?: 'high' | 'medium' | 'low';
  };
  status: 'pending' | 'viewed' | 'shortlisted' | 'rejected';
  created_at: string;
  updated_at: string;
}

export const useAICandidateMatching = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Generate AI-powered candidate recommendations
  const generateRecommendations = useCallback(async (
    clientProjectId: string, 
    candidatePool?: any[]
  ) => {
    setIsGenerating(true);
    
    try {
      console.log('Generating AI recommendations for project:', clientProjectId);
      
      const { data, error } = await supabase.functions.invoke('enhanced-ai-matching', {
        body: { 
          jobId: clientProjectId,
          candidateIds: candidatePool?.map(c => c.id)
        }
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!data.success) {
        throw new Error(data.error || 'Failed to generate recommendations');
      }

      toast.success(`Generated ${data.recommendations.length} AI-powered recommendations`);
      
      // Refresh recommendations
      await loadRecommendations(clientProjectId);
      
      return data;
    } catch (error: any) {
      console.error('Error generating recommendations:', error);
      toast.error(error.message || 'Failed to generate AI recommendations');
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  // Load existing recommendations
  const loadRecommendations = useCallback(async (clientProjectId: string) => {
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase
        .from('ai_candidate_recommendations')
        .select(`
          *,
          candidates (
            first_name,
            last_name,
            email,
            experience_years,
            skills,
            current_role,
            education
          )
        `)
        .eq('client_project_id', clientProjectId)
        .order('match_score', { ascending: false });

      if (error) throw error;

      const formattedRecommendations = data.map(rec => ({
        ...rec,
        key_strengths: JSON.parse(typeof rec.key_strengths === 'string' ? rec.key_strengths : '[]'),
        potential_concerns: JSON.parse(typeof rec.potential_concerns === 'string' ? rec.potential_concerns : '[]'),
        market_insights: JSON.parse(typeof rec.market_insights === 'string' ? rec.market_insights : '{}')
      })) as AIRecommendation[];

      setRecommendations(formattedRecommendations);
      return formattedRecommendations;
    } catch (error: any) {
      console.error('Error loading recommendations:', error);
      toast.error('Failed to load recommendations');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update recommendation status
  const updateRecommendationStatus = useCallback(async (
    recommendationId: string, 
    status: AIRecommendation['status']
  ) => {
    try {
      const { error } = await supabase
        .from('ai_candidate_recommendations')
        .update({ 
          status,
          updated_at: new Date().toISOString()
        })
        .eq('id', recommendationId);

      if (error) throw error;

      // Update local state
      setRecommendations(prev => 
        prev.map(rec => 
          rec.id === recommendationId 
            ? { ...rec, status, updated_at: new Date().toISOString() }
            : rec
        )
      );

      toast.success(`Recommendation ${status}`);
      return true;
    } catch (error: any) {
      console.error('Error updating recommendation:', error);
      toast.error('Failed to update recommendation');
      return false;
    }
  }, []);

  // Get market insights for a specific position
  const getMarketInsights = useCallback(async (positionTitle: string, location: string) => {
    try {
      // No real market data API connected yet — return empty/zeroed insights
      return {
        salary_range: 'Not available',
        market_demand: 'Unknown',
        typical_requirements: [] as string[],
        competition_level: 'medium' as const,
        hiring_timeline: 'Not available'
      };
    } catch (error) {
      console.error('Error getting market insights:', error);
      return null;
    }
  }, []);

  // Get recommendations summary
  const getRecommendationsSummary = useCallback((recs: AIRecommendation[]) => {
    return {
      total: recs.length,
      perfect_matches: recs.filter(r => r.recommendation_type === 'perfect_match').length,
      good_fits: recs.filter(r => r.recommendation_type === 'good_fit').length,
      potential: recs.filter(r => r.recommendation_type === 'potential').length,
      average_score: recs.length > 0 
        ? Math.round(recs.reduce((sum, r) => sum + r.match_score, 0) / recs.length)
        : 0,
      pending: recs.filter(r => r.status === 'pending').length,
      shortlisted: recs.filter(r => r.status === 'shortlisted').length
    };
  }, []);

  return {
    recommendations,
    isGenerating,
    isLoading,
    generateRecommendations,
    loadRecommendations,
    updateRecommendationStatus,
    getMarketInsights,
    getRecommendationsSummary
  };
};