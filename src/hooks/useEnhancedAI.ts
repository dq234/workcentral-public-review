import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface MatchingWeights {
  skillsWeight: number;
  experienceWeight: number;
  educationWeight: number;
  locationWeight: number;
  cultureWeight: number;
  compensationWeight: number;
}

interface EnhancedMatchResult {
  candidateId: string;
  matchScore: {
    overall: number;
    breakdown: {
      skills: number;
      experience: number;
      education: number;
      location: number;
      culture: number;
      compensation: number;
    };
  };
  insights: {
    summary: string;
    strengths: string[];
    concerns: string[];
    recommendation: string;
  };
  riskFactors: string[];
  marketAnalysis: {
    demand_level: string;
    salary_benchmark: number;
    competition_score: number;
    hiring_timeline: string;
  } | null;
  predictedOutcome: {
    likelihood: string;
    confidence: number;
  } | null;
}

export const useEnhancedAI = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<EnhancedMatchResult[]>([]);

  const runEnhancedMatching = useCallback(async (
    jobId: string,
    candidateIds?: string[],
    customWeights?: Partial<MatchingWeights>
  ) => {
    setIsAnalyzing(true);
    
    try {
      console.log('Running enhanced AI matching for job:', jobId);
      
      const { data, error } = await supabase.functions.invoke('enhanced-ai-matching', {
        body: { 
          jobId,
          candidateIds,
          weights: customWeights
        }
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!data.success) {
        throw new Error(data.error || 'Enhanced matching failed');
      }

      setResults(data.topMatches || []);
      
      toast.success(
        `Enhanced AI analysis complete: ${data.viableCandidates} viable candidates found from ${data.totalCandidates} analyzed`
      );
      
      return data;
    } catch (error: any) {
      console.error('Error in enhanced AI matching:', error);
      toast.error(error.message || 'Failed to run enhanced AI matching');
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const getPersonalizedInsights = useCallback(async (candidateId: string, jobId: string) => {
    try {
      const result = results.find(r => r.candidateId === candidateId);
      if (result) {
        return result;
      }

      // If not in current results, run analysis for specific candidate
      const data = await runEnhancedMatching(jobId, [candidateId]);
      return data?.topMatches?.[0] || null;
    } catch (error) {
      console.error('Error getting personalized insights:', error);
      return null;
    }
  }, [results, runEnhancedMatching]);

  const getBulkAnalytics = useCallback((results: EnhancedMatchResult[]) => {
    const totalCandidates = results.length;
    const averageScore = totalCandidates > 0 
      ? Math.round(results.reduce((sum, r) => sum + r.matchScore.overall, 0) / totalCandidates)
      : 0;

    const scoreDistribution = {
      excellent: results.filter(r => r.matchScore.overall >= 85).length,
      good: results.filter(r => r.matchScore.overall >= 70 && r.matchScore.overall < 85).length,
      fair: results.filter(r => r.matchScore.overall >= 50 && r.matchScore.overall < 70).length,
      poor: results.filter(r => r.matchScore.overall < 50).length
    };

    const topSkillGaps = results
      .flatMap(r => r.insights.concerns)
      .reduce((acc: Record<string, number>, concern) => {
        acc[concern] = (acc[concern] || 0) + 1;
        return acc;
      }, {});

    const commonStrengths = results
      .flatMap(r => r.insights.strengths)
      .reduce((acc: Record<string, number>, strength) => {
        acc[strength] = (acc[strength] || 0) + 1;
        return acc;
      }, {});

    return {
      totalCandidates,
      averageScore,
      scoreDistribution,
      topSkillGaps: Object.entries(topSkillGaps)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([gap, count]) => ({ gap, count })),
      commonStrengths: Object.entries(commonStrengths)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([strength, count]) => ({ strength, count }))
    };
  }, []);

  const generateHiringRecommendations = useCallback((jobId: string, results: EnhancedMatchResult[]) => {
    const topCandidates = results
      .filter(r => r.matchScore.overall >= 70)
      .sort((a, b) => b.matchScore.overall - a.matchScore.overall)
      .slice(0, 5);

    const recommendations = {
      immediate: topCandidates.filter(c => c.predictedOutcome?.likelihood === 'high'),
      shortlist: topCandidates.filter(c => c.predictedOutcome?.likelihood === 'medium'),
      potential: results.filter(r => r.matchScore.overall >= 60 && r.matchScore.overall < 70),
      reject: results.filter(r => r.matchScore.overall < 50)
    };

    const actionItems = [];
    
    if (recommendations.immediate.length === 0) {
      actionItems.push('Consider expanding search criteria - no immediate matches found');
    }
    
    if (recommendations.shortlist.length > 10) {
      actionItems.push('Large shortlist - consider raising minimum requirements');
    }
    
    const skillGaps = getBulkAnalytics(results).topSkillGaps;
    if (skillGaps.length > 0) {
      actionItems.push(`Most common skill gap: ${skillGaps[0].gap}`);
    }

    return {
      categories: recommendations,
      actionItems,
      summary: `${topCandidates.length} strong candidates identified from ${results.length} analyzed`
    };
  }, [getBulkAnalytics]);

  return {
    isAnalyzing,
    results,
    runEnhancedMatching,
    getPersonalizedInsights,
    getBulkAnalytics,
    generateHiringRecommendations
  };
};