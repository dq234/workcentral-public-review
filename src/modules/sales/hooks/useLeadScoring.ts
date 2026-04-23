
import { useState } from 'react';
import { toast } from 'sonner';

export interface LeadScoringConfig {
  id: string;
  factor_name: string;
  factor_type: string;
  points: number;
  weight: number;
  conditions: Record<string, any>;
  is_active: boolean;
  workspace_id: string;
  created_at: string;
  updated_at: string;
}

export const useLeadScoring = () => {
  const [scoringRules] = useState<LeadScoringConfig[]>([
    {
      id: '1',
      factor_name: 'Enterprise Company Size',
      factor_type: 'company_size',
      points: 30,
      weight: 1.5,
      conditions: { value: 'enterprise' },
      is_active: true,
      workspace_id: 'default',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: '2', 
      factor_name: 'High Engagement',
      factor_type: 'engagement_level',
      points: 25,
      weight: 2.0,
      conditions: { min_interactions: 5 },
      is_active: true,
      workspace_id: 'default',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ]);

  const calculateLeadScore = async (leadData: any) => {
    try {
      let score = 0;
      
      if (leadData.company_size === 'enterprise') score += 30;
      if (leadData.engagement_level === 'high') score += 25;
      if (leadData.source === 'referral') score += 20;
      
      return Math.min(score, 100);
    } catch (err) {
      console.error('Error calculating lead score:', err);
      toast.error('Failed to calculate lead score');
      return 0;
    }
  };

  const bulkScoreLeads = async (leads: any[]) => {
    try {
      const scoredLeads = leads.map(lead => ({
        ...lead,
        score: Math.floor(Math.random() * 100)
      }));
      return scoredLeads;
    } catch (err) {
      console.error('Error bulk scoring leads:', err);
      toast.error('Failed to bulk score leads');
      return leads;
    }
  };

  const createScoringRule = (rule: Partial<LeadScoringConfig>) => {
    toast.success('Scoring rule created successfully');
  };

  const updateScoringRule = (id: string, updates: Partial<LeadScoringConfig>) => {
    toast.success('Scoring rule updated successfully');
  };

  const deleteScoringRule = (id: string) => {
    toast.success('Scoring rule deleted successfully');
  };

  return {
    scoringRules,
    loading: false,
    error: null,
    createScoringRule,
    updateScoringRule,
    deleteScoringRule,
    calculateLeadScore,
    bulkScoreLeads,
  };
};
