import { useEffect, useRef } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '@/integrations/supabase/client';

/**
 * Auto-links the current auth user to their employee record via email match.
 * Runs once per session. Idempotent. Never overwrites existing user_id.
 */
export const useEmployeeAutoLink = () => {
  const { user } = useAuth();
  const attemptedRef = useRef(false);

  useEffect(() => {
    if (!user?.email || attemptedRef.current) return;
    attemptedRef.current = true;

    const linkEmployee = async () => {
      try {
        const { data, error } = await supabase.rpc('link_employee_by_email', {
          p_user_id: user.id,
          p_email: user.email!,
        });

        if (error) {
          console.warn('[EmployeeAutoLink] RPC error:', error.message);
          return;
        }

        const result = data as { status: string; employee_id?: string } | null;
        if (result?.status === 'linked') {
          console.log(`[EmployeeAutoLink] Linked employee ${result.employee_id} to user ${user.id}`);
        } else if (result?.status === 'already_linked') {
          console.log('[EmployeeAutoLink] User already linked to employee');
        } else {
          console.log('[EmployeeAutoLink] No matching unlinked employee found');
        }
      } catch (err) {
        console.warn('[EmployeeAutoLink] Unexpected error:', err);
      }
    };

    linkEmployee();
  }, [user?.id, user?.email]);
};
