/**
 * Impersonation Hook
 * 
 * Provides super-admin impersonation flow:
 * - Start/end impersonation sessions (DB-tracked)
 * - Override effective userId for downstream hooks
 * - All actions logged to impersonation_sessions + audit_logs
 */

import { createContext, useContext, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface ImpersonationState {
  isImpersonating: boolean;
  targetUserId: string | null;
  targetUserEmail: string | null;
  targetUserRole: string | null;
  sessionId: string | null;
  startedAt: string | null;
}

export interface ImpersonationActions {
  startImpersonation: (targetUserId: string, reason: string) => Promise<boolean>;
  endImpersonation: () => Promise<void>;
  effectiveUserId: string | null;
}

const initialState: ImpersonationState = {
  isImpersonating: false,
  targetUserId: null,
  targetUserEmail: null,
  targetUserRole: null,
  sessionId: null,
  startedAt: null,
};

export const useImpersonation = () => {
  const { user } = useAuth();
  const [state, setState] = useState<ImpersonationState>(initialState);

  const startImpersonation = useCallback(async (targetUserId: string, reason: string): Promise<boolean> => {
    if (!user) {
      toast.error('You must be authenticated to impersonate');
      return false;
    }

    if (!reason.trim()) {
      toast.error('A reason is required for impersonation');
      return false;
    }

    try {
      // Verify current user is super_admin
      const { data: roleCheck } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'super_admin')
        .eq('is_active', true)
        .maybeSingle();

      if (!roleCheck) {
        toast.error('Only super admins can impersonate users');
        return false;
      }

      // Fetch target user info
      const { data: targetProfile } = await supabase
        .from('profiles')
        .select('email, first_name, last_name')
        .eq('id', targetUserId)
        .maybeSingle();

      const { data: targetRole } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', targetUserId)
        .eq('is_active', true)
        .maybeSingle();

      // Create impersonation session
      const { data: session, error: sessionError } = await supabase
        .from('impersonation_sessions' as any)
        .insert({
          admin_user_id: user.id,
          target_user_id: targetUserId,
          reason: reason.trim(),
          is_active: true,
        })
        .select('id')
        .single();

      if (sessionError) {
        console.error('Failed to create impersonation session:', sessionError);
        toast.error('Failed to start impersonation session');
        return false;
      }

      // Log to audit
      await supabase.from('audit_logs').insert({
        user_id: user.id,
        action: 'impersonation_started',
        resource_type: 'user',
        resource_id: targetUserId,
        severity: 'high',
        details: {
          target_user_id: targetUserId,
          target_email: targetProfile?.email,
          reason,
          session_id: (session as any)?.id,
        },
      });

      setState({
        isImpersonating: true,
        targetUserId,
        targetUserEmail: targetProfile?.email || null,
        targetUserRole: targetRole?.role || null,
        sessionId: (session as any)?.id || null,
        startedAt: new Date().toISOString(),
      });

      toast.success(`Now impersonating ${targetProfile?.email || targetUserId}`);
      return true;
    } catch (error) {
      console.error('Impersonation error:', error);
      toast.error('Failed to start impersonation');
      return false;
    }
  }, [user]);

  const endImpersonation = useCallback(async () => {
    if (!state.sessionId || !user) {
      setState(initialState);
      return;
    }

    try {
      // End the session
      await supabase
        .from('impersonation_sessions' as any)
        .update({ is_active: false, ended_at: new Date().toISOString() })
        .eq('id', state.sessionId);

      // Audit log
      await supabase.from('audit_logs').insert({
        user_id: user.id,
        action: 'impersonation_ended',
        resource_type: 'user',
        resource_id: state.targetUserId,
        severity: 'high',
        details: {
          target_user_id: state.targetUserId,
          session_id: state.sessionId,
          duration_seconds: Math.floor(
            (Date.now() - new Date(state.startedAt!).getTime()) / 1000
          ),
        },
      });

      toast.info('Impersonation session ended');
    } catch (error) {
      console.error('Error ending impersonation:', error);
    } finally {
      setState(initialState);
    }
  }, [state, user]);

  // The effective user ID: impersonated user or actual user
  const effectiveUserId = state.isImpersonating
    ? state.targetUserId
    : user?.id || null;

  return {
    ...state,
    startImpersonation,
    endImpersonation,
    effectiveUserId,
  };
};
