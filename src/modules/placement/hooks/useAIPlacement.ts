import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface AISettings {
  id: string;
  tenant_id: string;
  ai_enabled: boolean;
  matching_enabled: boolean;
  forecasting_enabled: boolean;
  provider: string;
  model: string | null;
  created_at: string;
  updated_at: string;
}

export interface MatchResult {
  id: string;
  tenant_id: string;
  job_id: string;
  candidate_id: string;
  match_score: number;
  reasons: {
    top_reasons: string[];
    gaps: string[];
    next_actions: string[];
  };
  signals: Record<string, any>;
  model_version: string;
  created_at: string;
}

export interface PlacementForecast {
  id: string;
  tenant_id: string;
  scope_type: 'course' | 'cohort' | 'partner_employer';
  scope_id: string;
  horizon_days: number;
  predictions: {
    apply_rate: number;
    interview_rate: number;
    hire_rate: number;
    expected_applications: number;
    expected_interviews: number;
    expected_hires: number;
  };
  drivers: Record<string, any>;
  confidence: number;
  risk_flags: Array<{
    level: 'low' | 'medium' | 'high';
    message: string;
    suggestion: string;
  }>;
  created_at: string;
}

export interface AIAuditLog {
  id: string;
  tenant_id: string;
  actor_user_id: string | null;
  action: string;
  input_ref: Record<string, any>;
  redaction_summary: Record<string, any>;
  output_ref: Record<string, any>;
  latency_ms: number | null;
  cost_estimate: number | null;
  status: string;
  error_message: string | null;
  created_at: string;
}

export function useAISettings(tenantId: string | null) {
  return useQuery({
    queryKey: ['ai-settings', tenantId],
    queryFn: async () => {
      if (!tenantId) return null;
      
      const { data, error } = await supabase
        .from('recraft_ai_settings')
        .select('*')
        .eq('tenant_id', tenantId)
        .maybeSingle();
      
      if (error) throw error;
      return data as AISettings | null;
    },
    enabled: !!tenantId,
  });
}

export function useUpdateAISettings(tenantId: string | null) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (updates: Partial<AISettings>) => {
      if (!tenantId) throw new Error('Tenant ID required');

      const { data: existing } = await supabase
        .from('recraft_ai_settings')
        .select('id')
        .eq('tenant_id', tenantId)
        .maybeSingle();

      if (existing) {
        const { data, error } = await supabase
          .from('recraft_ai_settings')
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq('tenant_id', tenantId)
          .select()
          .single();
        
        if (error) throw error;
        return data;
      } else {
        const { data, error } = await supabase
          .from('recraft_ai_settings')
          .insert({ tenant_id: tenantId, ...updates })
          .select()
          .single();
        
        if (error) throw error;
        return data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-settings', tenantId] });
      toast({ title: 'AI settings updated successfully' });
    },
    onError: (error: Error) => {
      toast({ 
        title: 'Failed to update AI settings', 
        description: error.message,
        variant: 'destructive' 
      });
    },
  });
}

export function useMatchResults(tenantId: string | null, jobId?: string) {
  return useQuery({
    queryKey: ['match-results', tenantId, jobId],
    queryFn: async () => {
      if (!tenantId) return [];
      
      let query = supabase
        .from('recraft_match_results')
        .select(`
          *,
          candidates:candidate_id (
            id,
            first_name,
            last_name,
            email,
            location
          )
        `)
        .eq('tenant_id', tenantId)
        .order('match_score', { ascending: false });
      
      if (jobId) {
        query = query.eq('job_id', jobId);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as (MatchResult & { candidates: any })[];
    },
    enabled: !!tenantId,
  });
}

export function useGenerateMatches() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      tenantId, 
      jobId, 
      cohortFilter,
      minReadiness,
      limit 
    }: { 
      tenantId: string; 
      jobId: string;
      cohortFilter?: string;
      minReadiness?: number;
      limit?: number;
    }) => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const response = await supabase.functions.invoke('recraft-generate-matches', {
        body: { 
          tenant_id: tenantId, 
          job_id: jobId,
          cohort_filter: cohortFilter,
          min_readiness: minReadiness,
          limit 
        },
      });

      if (response.error) throw response.error;
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['match-results'] });
      if (data.ai_disabled) {
        toast({ 
          title: 'AI matching is disabled', 
          description: 'Enable AI matching in settings to generate matches',
          variant: 'destructive' 
        });
      } else {
        toast({ 
          title: 'Matches generated', 
          description: `Generated ${data.matches_generated} matches` 
        });
      }
    },
    onError: (error: Error) => {
      toast({ 
        title: 'Failed to generate matches', 
        description: error.message,
        variant: 'destructive' 
      });
    },
  });
}

export function usePlacementForecasts(tenantId: string | null, scopeType?: string) {
  return useQuery({
    queryKey: ['placement-forecasts', tenantId, scopeType],
    queryFn: async () => {
      if (!tenantId) return [];
      
      let query = supabase
        .from('recraft_placement_forecasts')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false });
      
      if (scopeType) {
        query = query.eq('scope_type', scopeType);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as PlacementForecast[];
    },
    enabled: !!tenantId,
  });
}

export function useGenerateForecast() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      tenantId, 
      scopeType, 
      scopeId,
      horizonDays = 30 
    }: { 
      tenantId: string; 
      scopeType: 'course' | 'cohort' | 'partner_employer';
      scopeId: string;
      horizonDays?: number;
    }) => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const response = await supabase.functions.invoke('recraft-generate-forecast', {
        body: { 
          tenant_id: tenantId, 
          scope_type: scopeType,
          scope_id: scopeId,
          horizon_days: horizonDays 
        },
      });

      if (response.error) throw response.error;
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['placement-forecasts'] });
      if (data.ai_disabled) {
        toast({ 
          title: 'AI forecasting is disabled', 
          description: 'Enable AI forecasting in settings',
          variant: 'destructive' 
        });
      } else {
        toast({ 
          title: 'Forecast generated', 
          description: `Confidence: ${data.forecast.confidence}%` 
        });
      }
    },
    onError: (error: Error) => {
      toast({ 
        title: 'Failed to generate forecast', 
        description: error.message,
        variant: 'destructive' 
      });
    },
  });
}

export function useAIAuditLogs(tenantId: string | null, limit = 100) {
  return useQuery({
    queryKey: ['ai-audit-logs', tenantId, limit],
    queryFn: async () => {
      if (!tenantId) return [];
      
      const { data, error } = await supabase
        .from('recraft_ai_audit_logs')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      return data as AIAuditLog[];
    },
    enabled: !!tenantId,
  });
}

export function useComputeCandidateFeatures() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      tenantId, 
      candidateId,
      userId 
    }: { 
      tenantId: string; 
      candidateId?: string;
      userId?: string;
    }) => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const response = await supabase.functions.invoke('recraft-compute-features', {
        body: { 
          tenant_id: tenantId, 
          candidate_id: candidateId,
          user_id: userId 
        },
      });

      if (response.error) throw response.error;
      return response.data;
    },
    onSuccess: (data) => {
      if (data.ai_disabled) {
        toast({ 
          title: 'AI features disabled', 
          description: 'Enable AI in settings to compute features',
          variant: 'destructive' 
        });
      } else {
        toast({ title: 'Candidate features computed successfully' });
      }
    },
    onError: (error: Error) => {
      toast({ 
        title: 'Failed to compute features', 
        description: error.message,
        variant: 'destructive' 
      });
    },
  });
}

export function useComputeJobProfile() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      tenantId, 
      jobId 
    }: { 
      tenantId: string; 
      jobId: string;
    }) => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const response = await supabase.functions.invoke('recraft-compute-job-profile', {
        body: { 
          tenant_id: tenantId, 
          job_id: jobId 
        },
      });

      if (response.error) throw response.error;
      return response.data;
    },
    onSuccess: (data) => {
      if (data.ai_disabled) {
        toast({ 
          title: 'AI features disabled', 
          description: 'Enable AI in settings to compute job profile',
          variant: 'destructive' 
        });
      } else {
        toast({ title: 'Job profile computed successfully' });
      }
    },
    onError: (error: Error) => {
      toast({ 
        title: 'Failed to compute job profile', 
        description: error.message,
        variant: 'destructive' 
      });
    },
  });
}
