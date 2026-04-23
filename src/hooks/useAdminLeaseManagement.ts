import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface AdminLease {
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
  suite?: {
    name: string;
    location_id: string;
    image_url: string;
  };
  renewal_intents?: AdminRenewalIntent[];
}

export interface AdminHold {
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
  deposit_invoice_id: string | null;
  status: string;
  created_at: string;
  suite?: {
    name: string;
    location_id: string;
  };
}

export interface AdminRenewalIntent {
  id: string;
  lease_id: string;
  intent: string;
  requested_term_unit: string | null;
  requested_term_count: number | null;
  note: string | null;
  created_by_user_id: string | null;
  created_at: string;
}

export interface AdminConflict {
  id: string;
  suite_resource_id: string;
  lease_id: string | null;
  hold_id: string | null;
  conflict_type: string;
  resolution: string;
  admin_user_id: string | null;
  metadata: Record<string, any>;
  created_at: string;
  suite?: {
    name: string;
  };
  lease?: {
    tenant_name: string;
    tenant_email: string;
  };
  hold?: {
    lead_name: string;
    lead_email: string;
  };
}

export const useAdminLeaseManagement = (workspaceId?: string | null) => {
  const [leases, setLeases] = useState<AdminLease[]>([]);
  const [holds, setHolds] = useState<AdminHold[]>([]);
  const [conflicts, setConflicts] = useState<AdminConflict[]>([]);
  const [renewalIntents, setRenewalIntents] = useState<AdminRenewalIntent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAllData = useCallback(async () => {
    if (!workspaceId) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);

      // Fetch leases scoped by workspace_id
      const { data: leasesData, error: leasesError } = await (supabase as any)
        .from('office_suite_leases')
        .select(`
          *,
          suite:workspace_resources(name, location_id, image_url)
        `)
        .eq('tenant_workspace_id', workspaceId)
        .order('created_at', { ascending: false });

      if (leasesError) throw leasesError;
      setLeases((leasesData as any[]) || []);

      // Fetch holds scoped by workspace_id
      const { data: holdsData, error: holdsError } = await (supabase as any)
        .from('office_suite_holds')
        .select(`
          *,
          suite:workspace_resources(name, location_id)
        `)
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });

      if (holdsError) throw holdsError;
      setHolds((holdsData as any[]) || []);

      // Fetch conflicts — filter by lease/hold IDs from this workspace
      const leaseIds = (leasesData || []).map((l: any) => l.id);
      const holdIds = (holdsData || []).map((h: any) => h.id);
      
      let conflictsData: any[] = [];
      if (leaseIds.length > 0 || holdIds.length > 0) {
        const { data, error: conflictsError } = await (supabase as any)
          .from('office_suite_conflicts')
          .select('*')
          .order('created_at', { ascending: false });

        if (conflictsError) throw conflictsError;
        // Filter client-side to conflicts involving this workspace's leases/holds
        conflictsData = (data || []).filter((c: any) => 
          leaseIds.includes(c.lease_id) || holdIds.includes(c.hold_id)
        );
      }
      setConflicts(conflictsData);

      // Fetch renewal intents for this workspace's leases
      if (leaseIds.length > 0) {
        const { data: intentsData, error: intentsError } = await (supabase as any)
          .from('office_lease_renewal_intents')
          .select('*')
          .in('lease_id', leaseIds)
          .order('created_at', { ascending: false });

        if (intentsError) throw intentsError;
        setRenewalIntents((intentsData as any[]) || []);
      } else {
        setRenewalIntents([]);
      }

    } catch (err) {
      console.error('Error fetching admin lease data:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch data';
      setError(errorMessage);
      toast.error('Failed to load lease management data');
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const cancelHold = useCallback(async (holdId: string, reason: string, issueRefund: boolean) => {
    try {
      // Update hold status
      const { error: updateError } = await supabase
        .from('office_suite_holds')
        .update({ 
          status: issueRefund ? 'REFUNDED' : 'CANCELLED'
        })
        .eq('id', holdId);

      if (updateError) throw updateError;

      // Get the hold details for conflict record
      const hold = holds.find(h => h.id === holdId);
      if (hold) {
        // Create conflict record
        const { error: conflictError } = await supabase
          .from('office_suite_conflicts')
          .insert({
            suite_resource_id: hold.suite_resource_id,
            hold_id: holdId,
            conflict_type: issueRefund ? 'REFUND_ISSUED' : 'ADMIN_OVERRIDE',
            resolution: reason,
            metadata: { 
              cancelled_by: 'admin',
              deposit_refunded: issueRefund,
              original_status: hold.status
            }
          });

        if (conflictError) console.error('Error creating conflict record:', conflictError);
      }

      toast.success(issueRefund ? 'Hold cancelled and refund initiated' : 'Hold cancelled');
      await fetchAllData();
      return true;
    } catch (err) {
      console.error('Error cancelling hold:', err);
      toast.error('Failed to cancel hold');
      return false;
    }
  }, [holds, fetchAllData]);

  const terminateLease = useCallback(async (leaseId: string, reason: string) => {
    try {
      const { error: updateError } = await supabase
        .from('office_suite_leases')
        .update({ status: 'TERMINATED' })
        .eq('id', leaseId);

      if (updateError) throw updateError;

      // Get lease for conflict record
      const lease = leases.find(l => l.id === leaseId);
      if (lease) {
        const { error: conflictError } = await supabase
          .from('office_suite_conflicts')
          .insert({
            suite_resource_id: lease.suite_resource_id,
            lease_id: leaseId,
            conflict_type: 'ADMIN_OVERRIDE',
            resolution: reason,
            metadata: { 
              action: 'terminate_lease',
              original_status: lease.status
            }
          });

        if (conflictError) console.error('Error creating conflict record:', conflictError);
      }

      toast.success('Lease terminated');
      await fetchAllData();
      return true;
    } catch (err) {
      console.error('Error terminating lease:', err);
      toast.error('Failed to terminate lease');
      return false;
    }
  }, [leases, fetchAllData]);

  const forceRenewLease = useCallback(async (
    leaseId: string, 
    termUnit: string, 
    termCount: number,
    note?: string
  ) => {
    try {
      // Create renewal intent
      const { error: intentError } = await supabase
        .from('office_lease_renewal_intents')
        .insert({
          lease_id: leaseId,
          intent: 'renew',
          requested_term_unit: termUnit,
          requested_term_count: termCount,
          note: note || 'Admin-initiated renewal'
        });

      if (intentError) throw intentError;

      // Update lease status
      const { error: updateError } = await supabase
        .from('office_suite_leases')
        .update({ 
          status: 'RENEWAL_PENDING',
          last_renewal_intent_at: new Date().toISOString()
        })
        .eq('id', leaseId);

      if (updateError) throw updateError;

      toast.success('Renewal initiated');
      await fetchAllData();
      return true;
    } catch (err) {
      console.error('Error renewing lease:', err);
      toast.error('Failed to initiate renewal');
      return false;
    }
  }, [fetchAllData]);

  const convertHoldToLease = useCallback(async (holdId: string) => {
    try {
      const hold = holds.find(h => h.id === holdId);
      if (!hold) {
        toast.error('Hold not found');
        return false;
      }

      const { data, error } = await supabase.rpc('convert_hold_to_lease' as any, {
        p_hold_id: holdId
      });

      if (error) throw error;

      const result = data as any;
      if (!result.success) {
        toast.error(result.error || 'Failed to convert hold');
        return false;
      }

      toast.success('Hold converted to lease successfully');
      await fetchAllData();
      return true;
    } catch (err) {
      console.error('Error converting hold:', err);
      toast.error('Failed to convert hold to lease');
      return false;
    }
  }, [holds, fetchAllData]);

  const resolveConflict = useCallback(async (
    conflictId: string, 
    resolution: string,
    action: 'keep_tenant' | 'keep_prospect' | 'relocate_prospect'
  ) => {
    try {
      const conflict = conflicts.find(c => c.id === conflictId);
      if (!conflict) {
        toast.error('Conflict not found');
        return false;
      }

      // Update conflict with resolution
      const { error: updateError } = await supabase
        .from('office_suite_conflicts')
        .update({
          resolution,
          metadata: {
            ...conflict.metadata,
            resolved_action: action,
            resolved_at: new Date().toISOString()
          }
        })
        .eq('id', conflictId);

      if (updateError) throw updateError;

      // Handle based on action
      if (action === 'keep_tenant' && conflict.hold_id) {
        await cancelHold(conflict.hold_id, 'Tenant renewed - offering alternatives', true);
      } else if (action === 'keep_prospect' && conflict.lease_id) {
        // Just update the conflict, lease will naturally end
      }

      toast.success('Conflict resolved');
      await fetchAllData();
      return true;
    } catch (err) {
      console.error('Error resolving conflict:', err);
      toast.error('Failed to resolve conflict');
      return false;
    }
  }, [conflicts, cancelHold, fetchAllData]);

  // Filtered getters
  const getActiveLeases = useCallback(() => {
    return leases.filter(l => l.status === 'ACTIVE' || l.status === 'RENEWAL_PENDING');
  }, [leases]);

  const getActiveHolds = useCallback(() => {
    return holds.filter(h => h.status === 'HOLD_ACTIVE');
  }, [holds]);

  const getPendingRenewals = useCallback(() => {
    return leases.filter(l => {
      const deadline = new Date(l.renewal_deadline);
      const now = new Date();
      const daysUntilDeadline = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return l.status === 'ACTIVE' && daysUntilDeadline <= 30 && daysUntilDeadline > 0;
    });
  }, [leases]);

  const getUnresolvedConflicts = useCallback(() => {
    return conflicts.filter(c => !c.metadata?.resolved_at);
  }, [conflicts]);

  return {
    leases,
    holds,
    conflicts,
    renewalIntents,
    loading,
    error,
    refetch: fetchAllData,
    // Actions
    cancelHold,
    terminateLease,
    forceRenewLease,
    convertHoldToLease,
    resolveConflict,
    // Filtered getters
    getActiveLeases,
    getActiveHolds,
    getPendingRenewals,
    getUnresolvedConflicts
  };
};
