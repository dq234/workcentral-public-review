import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from './useWorkspace';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface ScorecardTemplate {
  id: string;
  workspace_id: string;
  scope_type: string;
  scope_ref_id: string | null;
  title: string;
  cadence: string;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ScorecardMetric {
  id: string;
  template_id: string;
  metric_key: string;
  metric_name: string;
  description: string | null;
  unit: string;
  direction: string;
  target_value: number | null;
  warning_threshold: number | null;
  critical_threshold: number | null;
  weight: number;
  sort_order: number;
  is_active: boolean;
}

export interface ScorecardPeriod {
  id: string;
  workspace_id: string;
  week_start_date: string;
  week_end_date: string;
  status: string;
  opened_at: string | null;
  closed_at: string | null;
}

export interface ScorecardInstance {
  id: string;
  period_id: string;
  template_id: string;
  workspace_id: string;
  scope_type: string;
  scope_ref_id: string | null;
  owner_user_id: string | null;
  reviewer_user_id: string | null;
  status: string;
  submitted_at: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface ScorecardEntry {
  id: string;
  instance_id: string;
  metric_id: string;
  actual_value: number | null;
  actual_text: string | null;
  rag: string;
  comment: string | null;
  evidence_url: string | null;
  updated_by: string | null;
  updated_at: string;
}

export interface ActionItem {
  id: string;
  workspace_id: string;
  related_instance_id: string | null;
  title: string;
  owner_user_id: string | null;
  due_date: string | null;
  status: string;
  priority: string;
  created_at: string;
}

// ---- Templates ----
export const useScorecardTemplates = () => {
  const { activeWorkspace } = useWorkspace();
  return useQuery({
    queryKey: ['scorecard-templates', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];
      const { data, error } = await supabase
        .from('ops_scorecard_templates' as any)
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as unknown as ScorecardTemplate[];
    },
    enabled: !!activeWorkspace?.id,
  });
};

export const useCreateTemplate = () => {
  const qc = useQueryClient();
  const { activeWorkspace } = useWorkspace();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (input: { title: string; scope_type: string; scope_ref_id?: string }) => {
      const { data, error } = await supabase
        .from('ops_scorecard_templates' as any)
        .insert({
          workspace_id: activeWorkspace!.id,
          title: input.title,
          scope_type: input.scope_type,
          scope_ref_id: input.scope_ref_id || null,
          created_by: user!.id,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['scorecard-templates'] });
      toast.success('Template created');
    },
    onError: (e: any) => toast.error(e.message),
  });
};

// ---- Periods ----
export const useScorecardPeriods = () => {
  const { activeWorkspace } = useWorkspace();
  return useQuery({
    queryKey: ['scorecard-periods', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];
      const { data, error } = await supabase
        .from('ops_scorecard_periods' as any)
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('week_start_date', { ascending: false })
        .limit(20);
      if (error) throw error;
      return (data || []) as unknown as ScorecardPeriod[];
    },
    enabled: !!activeWorkspace?.id,
  });
};

export const useCreatePeriod = () => {
  const qc = useQueryClient();
  const { activeWorkspace } = useWorkspace();
  return useMutation({
    mutationFn: async (input: { week_start_date: string; week_end_date: string }) => {
      const { data, error } = await supabase
        .from('ops_scorecard_periods' as any)
        .insert({
          workspace_id: activeWorkspace!.id,
          week_start_date: input.week_start_date,
          week_end_date: input.week_end_date,
          status: 'open',
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['scorecard-periods'] });
      toast.success('Period opened');
    },
    onError: (e: any) => toast.error(e.message),
  });
};

// ---- Instances ----
export const useScorecardInstances = (periodId?: string) => {
  const { activeWorkspace } = useWorkspace();
  return useQuery({
    queryKey: ['scorecard-instances', activeWorkspace?.id, periodId],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];
      let query = supabase
        .from('ops_scorecard_instances' as any)
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false });
      if (periodId) query = query.eq('period_id', periodId);
      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as unknown as ScorecardInstance[];
    },
    enabled: !!activeWorkspace?.id,
  });
};

export const useScorecardInstance = (instanceId: string) => {
  return useQuery({
    queryKey: ['scorecard-instance', instanceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ops_scorecard_instances' as any)
        .select('*')
        .eq('id', instanceId)
        .single();
      if (error) throw error;
      return data as unknown as ScorecardInstance;
    },
    enabled: !!instanceId,
  });
};

export const useUpdateInstanceStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const updates: any = { status };
      if (status === 'submitted') updates.submitted_at = new Date().toISOString();
      if (status === 'approved' || status === 'needs_changes') updates.reviewed_at = new Date().toISOString();
      const { error } = await supabase
        .from('ops_scorecard_instances' as any)
        .update(updates)
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['scorecard-instances'] });
      qc.invalidateQueries({ queryKey: ['scorecard-instance'] });
      toast.success('Status updated');
    },
    onError: (e: any) => toast.error(e.message),
  });
};

// ---- Entries ----
export const useScorecardEntries = (instanceId: string) => {
  return useQuery({
    queryKey: ['scorecard-entries', instanceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ops_scorecard_entries' as any)
        .select('*')
        .eq('instance_id', instanceId);
      if (error) throw error;
      return (data || []) as unknown as ScorecardEntry[];
    },
    enabled: !!instanceId,
  });
};

export const useUpsertEntry = () => {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (input: { instance_id: string; metric_id: string; actual_value?: number; actual_text?: string; comment?: string }) => {
      const { error } = await supabase
        .from('ops_scorecard_entries' as any)
        .upsert({
          instance_id: input.instance_id,
          metric_id: input.metric_id,
          actual_value: input.actual_value ?? null,
          actual_text: input.actual_text ?? null,
          comment: input.comment ?? null,
          updated_by: user!.id,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'instance_id,metric_id' });
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['scorecard-entries', vars.instance_id] });
    },
    onError: (e: any) => toast.error(e.message),
  });
};

// ---- Metrics ----
export const useScorecardMetrics = (templateId?: string) => {
  return useQuery({
    queryKey: ['scorecard-metrics', templateId],
    queryFn: async () => {
      if (!templateId) return [];
      const { data, error } = await supabase
        .from('ops_scorecard_metrics' as any)
        .select('*')
        .eq('template_id', templateId)
        .eq('is_active', true)
        .order('sort_order');
      if (error) throw error;
      return (data || []) as unknown as ScorecardMetric[];
    },
    enabled: !!templateId,
  });
};

// ---- Action Items ----
export const useActionItems = () => {
  const { activeWorkspace } = useWorkspace();
  return useQuery({
    queryKey: ['scorecard-action-items', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];
      const { data, error } = await supabase
        .from('ops_action_items' as any)
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return (data || []) as unknown as ActionItem[];
    },
    enabled: !!activeWorkspace?.id,
  });
};

export const useCreateActionItem = () => {
  const qc = useQueryClient();
  const { activeWorkspace } = useWorkspace();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (input: { title: string; related_instance_id?: string; due_date?: string; priority?: string }) => {
      const { error } = await supabase
        .from('ops_action_items' as any)
        .insert({
          workspace_id: activeWorkspace!.id,
          title: input.title,
          related_instance_id: input.related_instance_id || null,
          owner_user_id: user!.id,
          due_date: input.due_date || null,
          priority: input.priority || 'medium',
        });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['scorecard-action-items'] });
      toast.success('Action item created');
    },
    onError: (e: any) => toast.error(e.message),
  });
};

export const useUpdateActionItemStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from('ops_action_items' as any)
        .update({ status })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['scorecard-action-items'] });
    },
    onError: (e: any) => toast.error(e.message),
  });
};

// ---- Cadence Events ----
export const useCadenceEvents = (instanceId?: string) => {
  const { activeWorkspace } = useWorkspace();
  return useQuery({
    queryKey: ['cadence-events', activeWorkspace?.id, instanceId],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];
      let query = supabase
        .from('ops_cadence_events' as any)
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false })
        .limit(50);
      if (instanceId) query = query.eq('instance_id', instanceId);
      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as unknown as Array<{ id: string; event_type: string; payload: any; created_at: string }>;
    },
    enabled: !!activeWorkspace?.id,
  });
};
