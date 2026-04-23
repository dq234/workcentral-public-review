import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { memberKioskAnalytics } from '@/lib/kioskAnalytics';
import { useKioskOfflineQueue } from './useKioskOfflineQueue';

export interface MemberLookup {
  user_id?: string;
  email?: string;
  phone?: string;
  member_code?: string;
  qr_data?: string;
}

export type MemberType = 'private_office' | 'virtual_office' | 'coworking' | 'shared_space' | 'staff' | 'unknown';

export interface MemberCheckInRequest {
  workspaceId: string;
  locationSlug?: string;
  locationId?: string;
  memberLookup: MemberLookup;
  memberType?: MemberType;
  notes?: string;
}

export interface MemberCheckInResult {
  ok: boolean;
  memberCheckinId?: string;
  workspaceId?: string;
  locationId?: string;
  checkedInAt?: string;
  memberName?: string;
  error?: string;
  code?: string;
  deduped?: boolean;
  queued_offline?: boolean;
}

interface UseKioskMemberCheckInReturn {
  checkIn: (request: MemberCheckInRequest) => Promise<MemberCheckInResult>;
  isCheckingIn: boolean;
  error: { code: string; message: string } | null;
  reset: () => void;
  // Offline queue state
  isOnline: boolean;
  pendingCount: number;
  isSyncing: boolean;
  forceSyncNow: () => void;
}

/**
 * Hook for member check-in via the kiosk-member-checkin edge function
 * Handles telemetry, error normalization, offline queue, and state management
 */
export function useKioskMemberCheckIn(workspaceId?: string, deviceId?: string): UseKioskMemberCheckInReturn {
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);

  // Initialize offline queue for member check-ins
  const offlineQueue = useKioskOfflineQueue(workspaceId || '', deviceId);

  const checkIn = useCallback(async (request: MemberCheckInRequest): Promise<MemberCheckInResult> => {
    setIsCheckingIn(true);
    setError(null);

    const sessionId = memberKioskAnalytics.getSessionId();

    // Generate dedupe key upfront for consistency
    const dedupeKey = await offlineQueue.generateDedupeKey(
      request.workspaceId,
      request.memberLookup.email,
      request.memberLookup.phone
    );

    const edgeFunctionPayload = {
      workspace_id: request.workspaceId,
      location_slug: request.locationSlug,
      location_id: request.locationId,
      member_lookup: {
        user_id: request.memberLookup.user_id,
        email: request.memberLookup.email,
        phone: request.memberLookup.phone,
        member_code: request.memberLookup.member_code,
        qr_data: request.memberLookup.qr_data,
      },
      member_type: request.memberType,
      notes: request.notes,
      session_id: sessionId,
      client_dedupe_key: dedupeKey,
      kiosk_device_id: deviceId,
    };

    try {
      const { data, error: fnError } = await supabase.functions.invoke('kiosk-member-checkin', {
        body: edgeFunctionPayload,
      });

      if (fnError) {
        // If network error, queue for offline sync
        if (fnError.message?.includes('network') || fnError.message?.includes('fetch') || fnError.message?.includes('Failed to fetch')) {
          console.log('📴 Network error - queueing member check-in for offline sync');
          await offlineQueue.enqueueEvent(edgeFunctionPayload as unknown as Record<string, unknown>);
          
          memberKioskAnalytics.error('OFFLINE_QUEUED', 'Check-in queued for offline sync', request.workspaceId);
          
          return {
            ok: true,
            queued_offline: true,
            memberName: request.memberLookup.email || request.memberLookup.phone || 'Member',
          };
        }

        // Try to extract the actual error message from the edge function response
        let errorMessage = 'Check-in failed. Please try again.';
        let errorCode = 'EDGE_FUNCTION_ERROR';
        
        try {
          // For non-2xx responses, the error context may contain the response body
          const context = (fnError as any)?.context;
          if (context && typeof context.json === 'function') {
            const body = await context.json();
            if (body?.error) errorMessage = body.error;
            if (body?.code) errorCode = body.code;
          } else if (fnError.message && !fnError.message.includes('non-2xx')) {
            errorMessage = fnError.message;
          }
        } catch {
          // Fall through with default message
        }

        const normalizedError = { code: errorCode, message: errorMessage };
        setError(normalizedError);
        memberKioskAnalytics.error(errorCode, errorMessage, request.workspaceId);
        return { ok: false, error: errorMessage, code: errorCode };
      }

      if (!data?.ok) {
        const normalizedError = { 
          code: data?.code || 'UNKNOWN_ERROR', 
          message: data?.error || 'Check-in failed. Please try again.' 
        };
        setError(normalizedError);
        memberKioskAnalytics.error(normalizedError.code, normalizedError.message, request.workspaceId);
        return { ok: false, error: normalizedError.message, code: normalizedError.code };
      }

      // Success - log completion telemetry
      memberKioskAnalytics.checkInComplete({
        memberCheckinId: data.member_checkin_id,
        memberType: request.memberType || 'unknown',
        locationId: data.location_id,
        workspaceId: request.workspaceId,
      });

      return {
        ok: true,
        memberCheckinId: data.member_checkin_id,
        workspaceId: data.workspace_id,
        locationId: data.location_id,
        checkedInAt: data.checked_in_at,
        memberName: data.member_name,
        deduped: data.deduped || false,
      };
    } catch (err) {
      console.error('❌ Unexpected member check-in error:', err);
      
      // Queue for offline sync on any error
      console.log('📴 Error occurred - queueing member check-in for offline sync');
      try {
        await offlineQueue.enqueueEvent(edgeFunctionPayload as unknown as Record<string, unknown>);
        return {
          ok: true,
          queued_offline: true,
          memberName: request.memberLookup.email || request.memberLookup.phone || 'Member',
        };
      } catch (queueError) {
        const normalizedError = { 
          code: 'EXCEPTION', 
          message: err instanceof Error ? err.message : 'An unexpected error occurred.' 
        };
        setError(normalizedError);
        memberKioskAnalytics.error('EXCEPTION', normalizedError.message, request.workspaceId);
        return { ok: false, error: normalizedError.message, code: normalizedError.code };
      }
    } finally {
      setIsCheckingIn(false);
    }
  }, [deviceId, offlineQueue]);

  const reset = useCallback(() => {
    setError(null);
    setIsCheckingIn(false);
  }, []);

  return {
    checkIn,
    isCheckingIn,
    error,
    reset,
    // Expose offline queue state
    isOnline: offlineQueue.isOnline,
    pendingCount: offlineQueue.pendingCount,
    isSyncing: offlineQueue.isSyncing,
    forceSyncNow: offlineQueue.forceSyncNow,
  };
}
