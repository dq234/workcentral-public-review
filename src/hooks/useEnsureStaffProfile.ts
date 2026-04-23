/**
 * useEnsureStaffProfile — Auto-provisions staff identity + profile on load.
 * 
 * Calls ensure_staff_identity_and_profile RPC once per session.
 * Replaces brittle "profile not found" states with auto-provisioning.
 */
import { useEffect, useRef, useState } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '@/integrations/supabase/client';

interface StaffProfileResult {
  status: 'ok' | 'error' | 'loading' | 'idle';
  personIdentityId: string | null;
  employeeId: string | null;
  staffProfileId: string | null;
  error: string | null;
}

export function useEnsureStaffProfile(workspaceId: string | null) {
  const { user } = useAuth();
  const attemptedRef = useRef(false);
  const [result, setResult] = useState<StaffProfileResult>({
    status: 'idle',
    personIdentityId: null,
    employeeId: null,
    staffProfileId: null,
    error: null,
  });

  useEffect(() => {
    if (!user?.id || !workspaceId || attemptedRef.current) return;
    attemptedRef.current = true;

    const ensure = async () => {
      setResult(prev => ({ ...prev, status: 'loading' }));
      try {
        const { data, error } = await supabase.rpc('ensure_staff_identity_and_profile', {
          p_user_id: user.id,
          p_workspace_id: workspaceId,
        });

        if (error) {
          console.error('[EnsureStaffProfile] RPC error:', error.message);
          setResult({
            status: 'error',
            personIdentityId: null,
            employeeId: null,
            staffProfileId: null,
            error: error.message,
          });
          return;
        }

        const d = data as any;
        if (d?.status === 'ok') {
          console.log('[EnsureStaffProfile] Staff identity ensured:', d);
          setResult({
            status: 'ok',
            personIdentityId: d.person_identity_id,
            employeeId: d.employee_id,
            staffProfileId: d.staff_profile_id,
            error: null,
          });
        } else {
          setResult({
            status: 'error',
            personIdentityId: null,
            employeeId: null,
            staffProfileId: null,
            error: d?.reason || 'Unknown error',
          });
        }
      } catch (err: any) {
        console.error('[EnsureStaffProfile] Unexpected error:', err);
        setResult({
          status: 'error',
          personIdentityId: null,
          employeeId: null,
          staffProfileId: null,
          error: err?.message || 'Failed to ensure staff profile',
        });
      }
    };

    ensure();
  }, [user?.id, workspaceId]);

  return result;
}
