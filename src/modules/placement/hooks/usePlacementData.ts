/**
 * Phase 2: Placement Engine Data Hooks
 */

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type {
  Cohort,
  CohortMember,
  PartnerEmployer,
  InternshipRole,
  EligibilityRule,
  JobReadinessScore,
  JobReadinessBreakdown,
  PlacementFunnelMetrics,
  PartnerPerformanceMetrics,
  EligibilityCheckResult
} from '../types/placement';

// ============================================
// COHORTS HOOK
// ============================================
export function useCohorts(tenantId?: string) {
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCohorts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('learn_cohorts')
        .select('*')
        .order('created_at', { ascending: false });

      if (tenantId) {
        query = query.eq('tenant_id', tenantId);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      // Get member counts
      const cohortsWithCounts = await Promise.all(
        (data || []).map(async (cohort) => {
          const { count } = await supabase
            .from('learn_cohort_members')
            .select('*', { count: 'exact', head: true })
            .eq('cohort_id', cohort.id);

          return {
            ...cohort,
            member_count: count || 0
          } as Cohort;
        })
      );

      setCohorts(cohortsWithCounts);
    } catch (err: any) {
      console.error('Error fetching cohorts:', err);
      setError(err.message);
      toast.error('Failed to load cohorts');
    } finally {
      setLoading(false);
    }
  }, [tenantId]);

  const createCohort = async (cohort: { name: string; tenant_id: string } & Partial<Omit<Cohort, 'name' | 'tenant_id'>>) => {
    try {
      const { data, error } = await supabase
        .from('learn_cohorts')
        .insert([cohort as any])
        .select()
        .single();

      if (error) throw error;

      toast.success('Cohort created successfully');
      fetchCohorts();
      return data;
    } catch (err: any) {
      console.error('Error creating cohort:', err);
      toast.error('Failed to create cohort');
      return null;
    }
  };

  const updateCohort = async (id: string, updates: Partial<Cohort>) => {
    try {
      const { error } = await supabase
        .from('learn_cohorts')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      toast.success('Cohort updated successfully');
      fetchCohorts();
      return true;
    } catch (err: any) {
      console.error('Error updating cohort:', err);
      toast.error('Failed to update cohort');
      return false;
    }
  };

  const deleteCohort = async (id: string) => {
    try {
      const { error } = await supabase
        .from('learn_cohorts')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Cohort deleted successfully');
      fetchCohorts();
      return true;
    } catch (err: any) {
      console.error('Error deleting cohort:', err);
      toast.error('Failed to delete cohort');
      return false;
    }
  };

  useEffect(() => {
    fetchCohorts();
  }, [fetchCohorts]);

  return {
    cohorts,
    loading,
    error,
    refetch: fetchCohorts,
    createCohort,
    updateCohort,
    deleteCohort
  };
}

// ============================================
// COHORT MEMBERS HOOK
// ============================================
export function useCohortMembers(cohortId?: string) {
  const [members, setMembers] = useState<CohortMember[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMembers = useCallback(async () => {
    if (!cohortId) {
      setMembers([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('learn_cohort_members')
        .select('*')
        .eq('cohort_id', cohortId)
        .order('joined_at', { ascending: false });

      if (error) throw error;

      setMembers((data || []) as CohortMember[]);
    } catch (err: any) {
      console.error('Error fetching cohort members:', err);
      toast.error('Failed to load cohort members');
    } finally {
      setLoading(false);
    }
  }, [cohortId]);

  const addMember = async (userId: string, role: CohortMember['role'] = 'learner') => {
    if (!cohortId) return null;

    try {
      const { data, error } = await supabase
        .from('learn_cohort_members')
        .insert([{
          cohort_id: cohortId,
          user_id: userId,
          role,
          status: 'active'
        }])
        .select()
        .single();

      if (error) throw error;

      toast.success('Member added to cohort');
      fetchMembers();
      return data;
    } catch (err: any) {
      console.error('Error adding cohort member:', err);
      toast.error('Failed to add member');
      return null;
    }
  };

  const updateMemberStatus = async (memberId: string, status: CohortMember['status']) => {
    try {
      const updates: any = { status };
      if (status === 'graduated') {
        updates.graduated_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('learn_cohort_members')
        .update(updates)
        .eq('id', memberId);

      if (error) throw error;

      toast.success('Member status updated');
      fetchMembers();
      return true;
    } catch (err: any) {
      console.error('Error updating member status:', err);
      toast.error('Failed to update status');
      return false;
    }
  };

  const removeMember = async (memberId: string) => {
    try {
      const { error } = await supabase
        .from('learn_cohort_members')
        .delete()
        .eq('id', memberId);

      if (error) throw error;

      toast.success('Member removed from cohort');
      fetchMembers();
      return true;
    } catch (err: any) {
      console.error('Error removing member:', err);
      toast.error('Failed to remove member');
      return false;
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  return {
    members,
    loading,
    refetch: fetchMembers,
    addMember,
    updateMemberStatus,
    removeMember
  };
}

// ============================================
// PARTNER EMPLOYERS HOOK
// ============================================
export function usePartnerEmployers(tenantId?: string) {
  const [partners, setPartners] = useState<PartnerEmployer[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPartners = useCallback(async () => {
    try {
      setLoading(true);

      let query = supabase
        .from('recraft_partner_employers')
        .select('*')
        .order('created_at', { ascending: false });

      if (tenantId) {
        query = query.eq('tenant_id', tenantId);
      }

      const { data, error } = await query;

      if (error) throw error;

      setPartners((data || []) as PartnerEmployer[]);
    } catch (err: any) {
      console.error('Error fetching partner employers:', err);
      toast.error('Failed to load partner employers');
    } finally {
      setLoading(false);
    }
  }, [tenantId]);

  const createPartner = async (partner: { name: string; tenant_id: string } & Partial<Omit<PartnerEmployer, 'name' | 'tenant_id'>>) => {
    try {
      const { data, error } = await supabase
        .from('recraft_partner_employers')
        .insert([partner as any])
        .select()
        .single();

      if (error) throw error;

      toast.success('Partner employer created');
      fetchPartners();
      return data;
    } catch (err: any) {
      console.error('Error creating partner:', err);
      toast.error('Failed to create partner');
      return null;
    }
  };

  const updatePartner = async (id: string, updates: Partial<PartnerEmployer>) => {
    try {
      const { error } = await supabase
        .from('recraft_partner_employers')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      toast.success('Partner employer updated');
      fetchPartners();
      return true;
    } catch (err: any) {
      console.error('Error updating partner:', err);
      toast.error('Failed to update partner');
      return false;
    }
  };

  const verifyPartner = async (id: string, verified: boolean) => {
    try {
      const { error } = await supabase
        .from('recraft_partner_employers')
        .update({
          verified,
          verification_date: verified ? new Date().toISOString() : null,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;

      toast.success(verified ? 'Partner verified' : 'Partner verification removed');
      fetchPartners();
      return true;
    } catch (err: any) {
      console.error('Error verifying partner:', err);
      toast.error('Failed to update verification status');
      return false;
    }
  };

  const deletePartner = async (id: string) => {
    try {
      const { error } = await supabase
        .from('recraft_partner_employers')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Partner employer deleted');
      fetchPartners();
      return true;
    } catch (err: any) {
      console.error('Error deleting partner:', err);
      toast.error('Failed to delete partner');
      return false;
    }
  };

  useEffect(() => {
    fetchPartners();
  }, [fetchPartners]);

  return {
    partners,
    loading,
    refetch: fetchPartners,
    createPartner,
    updatePartner,
    verifyPartner,
    deletePartner
  };
}

// ============================================
// INTERNSHIP ROLES HOOK
// ============================================
export function useInternshipRoles(tenantId?: string) {
  const [internships, setInternships] = useState<InternshipRole[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInternships = useCallback(async () => {
    try {
      setLoading(true);

      let query = supabase
        .from('recraft_internship_roles')
        .select('*')
        .order('created_at', { ascending: false });

      if (tenantId) {
        query = query.eq('tenant_id', tenantId);
      }

      const { data, error } = await query;

      if (error) throw error;

      setInternships((data || []) as InternshipRole[]);
    } catch (err: any) {
      console.error('Error fetching internship roles:', err);
      toast.error('Failed to load internship roles');
    } finally {
      setLoading(false);
    }
  }, [tenantId]);

  const createInternship = async (internship: { title: string; tenant_id: string } & Partial<Omit<InternshipRole, 'title' | 'tenant_id'>>) => {
    try {
      const { data, error } = await supabase
        .from('recraft_internship_roles')
        .insert([internship as any])
        .select()
        .single();

      if (error) throw error;

      toast.success('Internship role created');
      fetchInternships();
      return data;
    } catch (err: any) {
      console.error('Error creating internship:', err);
      toast.error('Failed to create internship role');
      return null;
    }
  };

  const updateInternship = async (id: string, updates: Partial<InternshipRole>) => {
    try {
      const { error } = await supabase
        .from('recraft_internship_roles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      toast.success('Internship role updated');
      fetchInternships();
      return true;
    } catch (err: any) {
      console.error('Error updating internship:', err);
      toast.error('Failed to update internship role');
      return false;
    }
  };

  const deleteInternship = async (id: string) => {
    try {
      const { error } = await supabase
        .from('recraft_internship_roles')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Internship role deleted');
      fetchInternships();
      return true;
    } catch (err: any) {
      console.error('Error deleting internship:', err);
      toast.error('Failed to delete internship role');
      return false;
    }
  };

  useEffect(() => {
    fetchInternships();
  }, [fetchInternships]);

  return {
    internships,
    loading,
    refetch: fetchInternships,
    createInternship,
    updateInternship,
    deleteInternship
  };
}

// ============================================
// ELIGIBILITY RULES HOOK
// ============================================
export function useEligibilityRules(targetType?: string, targetId?: string) {
  const [rules, setRules] = useState<EligibilityRule[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRules = useCallback(async () => {
    try {
      setLoading(true);

      let query = supabase
        .from('recraft_eligibility_rules')
        .select('*')
        .order('priority', { ascending: true });

      if (targetType && targetId) {
        query = query.eq('target_type', targetType).eq('target_id', targetId);
      }

      const { data, error } = await query;

      if (error) throw error;

      setRules((data || []) as EligibilityRule[]);
    } catch (err: any) {
      console.error('Error fetching eligibility rules:', err);
      toast.error('Failed to load eligibility rules');
    } finally {
      setLoading(false);
    }
  }, [targetType, targetId]);

  const createRule = async (rule: { 
    target_type: string; 
    target_id: string; 
    rule_type: string; 
    tenant_id: string;
  } & Partial<Omit<EligibilityRule, 'target_type' | 'target_id' | 'rule_type' | 'tenant_id'>>) => {
    try {
      const { data, error } = await supabase
        .from('recraft_eligibility_rules')
        .insert([rule as any])
        .select()
        .single();

      if (error) throw error;

      toast.success('Eligibility rule created');
      fetchRules();
      return data;
    } catch (err: any) {
      console.error('Error creating rule:', err);
      toast.error('Failed to create eligibility rule');
      return null;
    }
  };

  const updateRule = async (id: string, updates: Partial<EligibilityRule>) => {
    try {
      const { error } = await supabase
        .from('recraft_eligibility_rules')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      toast.success('Eligibility rule updated');
      fetchRules();
      return true;
    } catch (err: any) {
      console.error('Error updating rule:', err);
      toast.error('Failed to update eligibility rule');
      return false;
    }
  };

  const deleteRule = async (id: string) => {
    try {
      const { error } = await supabase
        .from('recraft_eligibility_rules')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Eligibility rule deleted');
      fetchRules();
      return true;
    } catch (err: any) {
      console.error('Error deleting rule:', err);
      toast.error('Failed to delete eligibility rule');
      return false;
    }
  };

  useEffect(() => {
    fetchRules();
  }, [fetchRules]);

  return {
    rules,
    loading,
    refetch: fetchRules,
    createRule,
    updateRule,
    deleteRule
  };
}

// ============================================
// JOB READINESS HOOK
// ============================================
export function useJobReadinessScore(userId?: string) {
  const [score, setScore] = useState<JobReadinessScore | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchScore = useCallback(async () => {
    if (!userId) {
      setScore(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('recraft_job_readiness_scores')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setScore({
          ...data,
          breakdown: (data.breakdown as unknown as JobReadinessBreakdown) || {
            course_completion: 0,
            assessment_average: 0,
            attendance: 0,
            projects_submitted: 0,
            professional_behavior: 0
          }
        } as JobReadinessScore);
      } else {
        setScore(null);
      }
    } catch (err: any) {
      console.error('Error fetching job readiness score:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const calculateScore = async (tenantId: string) => {
    if (!userId) return null;

    try {
      const { data, error } = await supabase
        .rpc('calculate_job_readiness_score', {
          p_user_id: userId,
          p_tenant_id: tenantId
        });

      if (error) throw error;

      toast.success('Job readiness score calculated');
      fetchScore();
      return data;
    } catch (err: any) {
      console.error('Error calculating score:', err);
      toast.error('Failed to calculate job readiness score');
      return null;
    }
  };

  useEffect(() => {
    fetchScore();
  }, [fetchScore]);

  return {
    score,
    loading,
    refetch: fetchScore,
    calculateScore
  };
}

// ============================================
// ELIGIBILITY CHECK HOOK
// ============================================
export function useEligibilityCheck() {
  const [checking, setChecking] = useState(false);

  const checkEligibility = async (
    userId: string,
    targetType: 'job' | 'internship',
    targetId: string
  ): Promise<EligibilityCheckResult | null> => {
    try {
      setChecking(true);

      const { data, error } = await supabase
        .rpc('check_placement_eligibility', {
          p_user_id: userId,
          p_target_type: targetType,
          p_target_id: targetId
        });

      if (error) throw error;

      // Cast the JSON result to our expected type
      const result = data as unknown as EligibilityCheckResult;
      return result || { eligible: true, unmet_rules: [], met_rules: [] };
    } catch (err: any) {
      console.error('Error checking eligibility:', err);
      toast.error('Failed to check eligibility');
      return null;
    } finally {
      setChecking(false);
    }
  };

  return {
    checkEligibility,
    checking
  };
}

// ============================================
// PLACEMENT ANALYTICS HOOK
// ============================================
export function usePlacementAnalytics(tenantId?: string) {
  const [funnelMetrics, setFunnelMetrics] = useState<PlacementFunnelMetrics[]>([]);
  const [partnerMetrics, setPartnerMetrics] = useState<PartnerPerformanceMetrics[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);

      // Fetch placement funnel metrics
      let funnelQuery = supabase
        .from('recraft_placement_funnel')
        .select('*');

      if (tenantId) {
        funnelQuery = funnelQuery.eq('tenant_id', tenantId);
      }

      const { data: funnelData, error: funnelError } = await funnelQuery;
      if (funnelError) throw funnelError;

      setFunnelMetrics((funnelData || []) as PlacementFunnelMetrics[]);

      // Fetch partner performance metrics
      const { data: partnerData, error: partnerError } = await supabase
        .from('recraft_partner_performance')
        .select('*');

      if (partnerError) throw partnerError;

      setPartnerMetrics((partnerData || []) as PartnerPerformanceMetrics[]);
    } catch (err: any) {
      console.error('Error fetching placement analytics:', err);
      toast.error('Failed to load placement analytics');
    } finally {
      setLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return {
    funnelMetrics,
    partnerMetrics,
    loading,
    refetch: fetchAnalytics
  };
}
