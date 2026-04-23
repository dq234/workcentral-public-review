import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

// Types for leave policies
export interface LeavePolicy {
  id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  version: number;
  effective_from: string;
  effective_to: string | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeavePolicyRule {
  id: string;
  workspace_id: string;
  policy_id: string;
  leave_type: string;
  accrual_method: 'monthly' | 'annual' | 'none';
  accrual_rate: number | null;
  annual_entitlement: number | null;
  carry_over_limit: number;
  carry_over_expiry_date: string | null;
  max_balance: number | null;
  min_notice_days: number;
  allow_negative_balance: boolean;
  requires_approval: boolean;
  approval_chain_json: any | null;
  rule_json: any | null;
  created_at: string;
  updated_at: string;
}

export interface LeavePolicyAssignment {
  id: string;
  workspace_id: string;
  policy_id: string;
  scope_type: 'workspace' | 'department' | 'role' | 'employee';
  scope_id: string | null;
  priority: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LeavePolicyWithRules extends LeavePolicy {
  leave_policy_rules: LeavePolicyRule[];
  leave_policy_assignments: LeavePolicyAssignment[];
}

export interface CreatePolicyInput {
  name: string;
  description?: string;
  effective_from: string;
  effective_to?: string;
  rules: Omit<LeavePolicyRule, 'id' | 'workspace_id' | 'policy_id' | 'created_at' | 'updated_at'>[];
}

export interface UpdatePolicyInput extends Partial<CreatePolicyInput> {
  id: string;
  is_active?: boolean;
}

export const useLeavePolicies = (workspaceId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch all policies with rules
  const {
    data: policies = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['leave_policies', workspaceId],
    queryFn: async () => {
      let query = supabase
        .from('leave_policies')
        .select(`
          *,
          leave_policy_rules(*),
          leave_policy_assignments(*)
        `)
        .order('created_at', { ascending: false });

      if (workspaceId) {
        query = query.eq('workspace_id', workspaceId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as LeavePolicyWithRules[];
    },
    enabled: !!user,
  });

  // Create policy with rules
  const createPolicyMutation = useMutation({
    mutationFn: async (input: CreatePolicyInput & { workspace_id: string }) => {
      const { rules, workspace_id, ...policyData } = input;

      // Create the policy
      const { data: policy, error: policyError } = await supabase
        .from('leave_policies')
        .insert({
          ...policyData,
          workspace_id,
          created_by: user?.id,
        })
        .select()
        .single();

      if (policyError) throw policyError;

      // Create the rules
      if (rules && rules.length > 0) {
        const rulesWithIds = rules.map(rule => ({
          ...rule,
          workspace_id,
          policy_id: policy.id,
        }));

        const { error: rulesError } = await supabase
          .from('leave_policy_rules')
          .insert(rulesWithIds);

        if (rulesError) throw rulesError;
      }

      return policy;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave_policies'] });
      toast.success('Leave policy created successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to create policy: ${error.message}`);
    },
  });

  // Update policy
  const updatePolicyMutation = useMutation({
    mutationFn: async (input: UpdatePolicyInput & { workspace_id: string }) => {
      const { id, rules, workspace_id, ...policyData } = input;

      // Update the policy
      const { data: policy, error: policyError } = await supabase
        .from('leave_policies')
        .update({
          ...policyData,
          updated_by: user?.id,
        })
        .eq('id', id)
        .select()
        .single();

      if (policyError) throw policyError;

      // Update rules if provided
      if (rules) {
        // Delete existing rules
        await supabase
          .from('leave_policy_rules')
          .delete()
          .eq('policy_id', id);

        // Insert new rules
        if (rules.length > 0) {
          const rulesWithIds = rules.map(rule => ({
            ...rule,
            workspace_id,
            policy_id: id,
          }));

          const { error: rulesError } = await supabase
            .from('leave_policy_rules')
            .insert(rulesWithIds);

          if (rulesError) throw rulesError;
        }
      }

      return policy;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave_policies'] });
      toast.success('Leave policy updated successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to update policy: ${error.message}`);
    },
  });

  // Toggle policy active status
  const togglePolicyMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase
        .from('leave_policies')
        .update({ is_active, updated_by: user?.id })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave_policies'] });
      toast.success('Policy status updated');
    },
    onError: (error: any) => {
      toast.error(`Failed to update policy: ${error.message}`);
    },
  });

  // Duplicate policy as new version
  const duplicatePolicyMutation = useMutation({
    mutationFn: async (policyId: string) => {
      // Get existing policy
      const { data: existing, error: fetchError } = await supabase
        .from('leave_policies')
        .select(`*, leave_policy_rules(*)`)
        .eq('id', policyId)
        .single();

      if (fetchError) throw fetchError;

      // Create new version
      const { data: newPolicy, error: createError } = await supabase
        .from('leave_policies')
        .insert({
          workspace_id: existing.workspace_id,
          name: `${existing.name} (v${existing.version + 1})`,
          description: existing.description,
          version: existing.version + 1,
          effective_from: new Date().toISOString().split('T')[0],
          created_by: user?.id,
        })
        .select()
        .single();

      if (createError) throw createError;

      // Copy rules
      if (existing.leave_policy_rules?.length > 0) {
        const newRules = existing.leave_policy_rules.map((rule: any) => ({
          workspace_id: rule.workspace_id,
          policy_id: newPolicy.id,
          leave_type: rule.leave_type,
          accrual_method: rule.accrual_method,
          accrual_rate: rule.accrual_rate,
          annual_entitlement: rule.annual_entitlement,
          carry_over_limit: rule.carry_over_limit,
          carry_over_expiry_date: rule.carry_over_expiry_date,
          max_balance: rule.max_balance,
          min_notice_days: rule.min_notice_days,
          allow_negative_balance: rule.allow_negative_balance,
          requires_approval: rule.requires_approval,
          approval_chain_json: rule.approval_chain_json,
          rule_json: rule.rule_json,
        }));

        const { error: rulesError } = await supabase
          .from('leave_policy_rules')
          .insert(newRules);

        if (rulesError) throw rulesError;
      }

      return newPolicy;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave_policies'] });
      toast.success('Policy duplicated as new version');
    },
    onError: (error: any) => {
      toast.error(`Failed to duplicate policy: ${error.message}`);
    },
  });

  // Create policy assignment
  const createAssignmentMutation = useMutation({
    mutationFn: async (input: Omit<LeavePolicyAssignment, 'id' | 'created_at' | 'updated_at'>) => {
      const { error } = await supabase
        .from('leave_policy_assignments')
        .insert(input);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave_policies'] });
      toast.success('Policy assignment created');
    },
    onError: (error: any) => {
      toast.error(`Failed to create assignment: ${error.message}`);
    },
  });

  // Delete policy
  const deletePolicyMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('leave_policies')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave_policies'] });
      toast.success('Policy deleted');
    },
    onError: (error: any) => {
      toast.error(`Failed to delete policy: ${error.message}`);
    },
  });

  return {
    policies,
    isLoading,
    error,
    refetch,
    createPolicy: createPolicyMutation.mutate,
    updatePolicy: updatePolicyMutation.mutate,
    togglePolicy: togglePolicyMutation.mutate,
    duplicatePolicy: duplicatePolicyMutation.mutate,
    createAssignment: createAssignmentMutation.mutate,
    deletePolicy: deletePolicyMutation.mutate,
    isCreating: createPolicyMutation.isPending,
    isUpdating: updatePolicyMutation.isPending,
  };
};
