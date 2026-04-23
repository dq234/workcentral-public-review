import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface SuiteAvailability {
  suite_resource_id: string;
  is_occupied_now: boolean;
  current_lease_end_date: string | null;
  renewal_deadline: string | null;
  renewal_intent: string | null;
  available_from_date: string | null;
  can_place_hold: boolean;
  monthly_rate: number;
  status: string;
  error?: string;
}

export interface OfficeSuiteLease {
  id: string;
  suite_resource_id: string;
  tenant_user_id: string | null;
  tenant_email: string | null;
  tenant_name: string | null;
  tenant_phone: string | null;
  tenant_company: string | null;
  start_date: string;
  end_date: string;
  term_unit: string;
  term_count: number;
  monthly_rent: number;
  deposit_amount: number;
  total_amount: number;
  renewal_deadline: string;
  status: string;
  auto_renew: boolean;
  last_renewal_intent_at: string | null;
  invoice_id: string | null;
  created_at: string;
  updated_at: string;
  // Joined data
  suite?: {
    name: string;
    location_id: string;
    image_url: string;
    capacity_min: number;
    capacity_max: number;
    amenities: any;
  };
}

export interface OfficeSuiteHold {
  id: string;
  suite_resource_id: string;
  lead_email: string;
  lead_name: string;
  lead_phone: string;
  desired_start_date: string;
  requested_term_unit: string;
  requested_term_count: number;
  hold_expires_at: string;
  deposit_amount: number;
  deposit_paid: boolean;
  status: string;
  created_at: string;
}

export interface RenewalIntent {
  id: string;
  lease_id: string;
  intent: 'renew' | 'not_renew' | 'undecided';
  requested_term_unit: string | null;
  requested_term_count: number | null;
  note: string | null;
  created_at: string;
}

export const useOfficeSuiteLeases = () => {
  const { user } = useAuth();
  const [leases, setLeases] = useState<OfficeSuiteLease[]>([]);
  const [holds, setHolds] = useState<OfficeSuiteHold[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUserLeases = useCallback(async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch leases
      const { data: leasesData, error: leasesError } = await supabase
        .from('office_suite_leases')
        .select(`
          *,
          suite:workspace_resources(name, location_id, image_url, capacity_min, capacity_max, amenities)
        `)
        .or(`tenant_user_id.eq.${user.id},tenant_email.eq.${user.email}`)
        .order('created_at', { ascending: false });

      if (leasesError) throw leasesError;
      setLeases((leasesData as any[]) || []);

      // Fetch holds for this user
      const { data: holdsData, error: holdsError } = await supabase
        .from('office_suite_holds')
        .select('*')
        .eq('lead_email', user.email)
        .order('created_at', { ascending: false });

      if (holdsError) throw holdsError;
      setHolds((holdsData as any[]) || []);

    } catch (err) {
      console.error('Error fetching lease data:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch lease data';
      setError(errorMessage);
      toast.error('Failed to load lease information');
    } finally {
      setLoading(false);
    }
  }, [user?.id, user?.email]);

  useEffect(() => {
    if (user?.id) {
      fetchUserLeases();
    }
  }, [user?.id, fetchUserLeases]);

  const getSuiteAvailability = useCallback(async (suiteResourceId: string): Promise<SuiteAvailability | null> => {
    try {
      const { data, error } = await supabase.rpc('get_suite_availability' as any, {
        p_suite_resource_id: suiteResourceId
      });

      if (error) throw error;
      return data as unknown as SuiteAvailability;
    } catch (err) {
      console.error('Error getting suite availability:', err);
      return null;
    }
  }, []);

  const placeSuiteHold = useCallback(async (
    suiteResourceId: string,
    desiredStartDate: Date,
    leadName: string,
    leadEmail: string,
    leadPhone: string,
    termUnit: string = 'month',
    termCount: number = 1
  ) => {
    try {
      const { data, error } = await supabase.rpc('place_suite_hold' as any, {
        p_suite_resource_id: suiteResourceId,
        p_desired_start_date: desiredStartDate.toISOString().split('T')[0],
        p_lead_name: leadName,
        p_lead_email: leadEmail,
        p_lead_phone: leadPhone,
        p_term_unit: termUnit,
        p_term_count: termCount
      });

      if (error) throw error;

      const result = data as any;
      if (!result.success) {
        toast.error(result.error || 'Failed to place hold');
        return null;
      }

      toast.success('Hold placed successfully!');
      await fetchUserLeases();
      return result;
    } catch (err) {
      console.error('Error placing hold:', err);
      toast.error('Failed to place hold');
      return null;
    }
  }, [fetchUserLeases]);

  const submitRenewalIntent = useCallback(async (
    leaseId: string,
    intent: 'renew' | 'not_renew' | 'undecided',
    termUnit?: string,
    termCount?: number,
    note?: string
  ) => {
    try {
      const { data, error } = await supabase.rpc('submit_renewal_intent' as any, {
        p_lease_id: leaseId,
        p_intent: intent,
        p_term_unit: termUnit,
        p_term_count: termCount,
        p_note: note
      });

      if (error) throw error;

      const result = data as any;
      if (!result.success) {
        toast.error(result.error || 'Failed to submit renewal intent');
        return null;
      }

      toast.success(result.message);
      await fetchUserLeases();
      return result;
    } catch (err) {
      console.error('Error submitting renewal intent:', err);
      toast.error('Failed to submit renewal intent');
      return null;
    }
  }, [fetchUserLeases]);

  const getActiveLeases = useCallback(() => {
    return leases.filter(l => l.status === 'ACTIVE' || l.status === 'RENEWAL_PENDING');
  }, [leases]);

  const getPendingLeases = useCallback(() => {
    return leases.filter(l => l.status === 'PENDING');
  }, [leases]);

  const getActiveHolds = useCallback(() => {
    return holds.filter(h => h.status === 'HOLD_ACTIVE');
  }, [holds]);

  const getLeaseById = useCallback((leaseId: string) => {
    return leases.find(l => l.id === leaseId);
  }, [leases]);

  return {
    leases,
    holds,
    loading,
    error,
    refetch: fetchUserLeases,
    getSuiteAvailability,
    placeSuiteHold,
    submitRenewalIntent,
    getActiveLeases,
    getPendingLeases,
    getActiveHolds,
    getLeaseById
  };
};
