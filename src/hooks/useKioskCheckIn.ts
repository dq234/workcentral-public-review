/**
 * Enhanced Kiosk Check-in Hook with Offline Support
 * Integrates with the offline queue for fail-safe check-ins
 */
import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useKioskOfflineQueue } from './useKioskOfflineQueue';

export interface KioskCheckInData {
  workspace_id: string;
  location_id: string;
  first_name: string;
  last_name?: string;
  email?: string;
  phone?: string;
  company?: string;
  purpose_of_visit: string;
  visitor_type?: string;
  host_name?: string;
  host_email?: string;
  host_phone?: string;
  metadata?: Record<string, unknown>;
  session_id?: string;
  duration_ms?: number;
  step_count?: number;
  kiosk_device_id?: string;
  consent_accepted?: boolean;
  consent_document_hash?: string;
  consent_document_name?: string;
  tour_interest?: boolean;
  interest_type?: string;
}

export interface KioskCheckInResult {
  ok: boolean;
  visitor_id?: string;
  visit_id?: string;
  visitor_token?: string;
  location_id?: string;
  workspace_id?: string;
  check_in_time?: string;
  visitor_name?: string;
  error?: string;
  errors?: string[];
  retry_after?: number;
  deduped?: boolean;
  notification_queued?: boolean;
  queued_offline?: boolean;
  coworking_order?: {
    order_id: string;
    pass_type_name: string;
    pass_type_code: string;
    location_name: string;
    start_at: string;
    end_at: string;
    status: string;
    quantity: number;
  };
}

export function useKioskCheckIn(workspaceId?: string, deviceId?: string) {
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize offline queue
  const offlineQueue = useKioskOfflineQueue(workspaceId || '', deviceId);

  const checkIn = useCallback(async (data: KioskCheckInData): Promise<KioskCheckInResult> => {
    setIsCheckingIn(true);
    setError(null);

    // Generate dedupe key upfront for consistency
    const dedupeKey = await offlineQueue.generateDedupeKey(
      data.workspace_id,
      data.email,
      data.phone
    );

    try {
      console.log('🚀 Calling kiosk-checkin edge function:', {
        workspace_id: data.workspace_id,
        location_id: data.location_id,
        name: `${data.first_name} ${data.last_name || ''}`.trim()
      });

      const { data: result, error: fnError } = await supabase.functions.invoke('kiosk-checkin', {
        body: {
          ...data,
          client_dedupe_key: dedupeKey,
          kiosk_device_id: deviceId,
        }
      });

      if (fnError) {
        console.error('❌ Edge function error:', fnError);
        
        // If network error, queue for offline sync
        if (fnError.message?.includes('network') || fnError.message?.includes('fetch')) {
          console.log('📴 Network error - queueing for offline sync');
          const queuedId = await offlineQueue.enqueueEvent(data as unknown as Record<string, unknown>);
          return {
            ok: true,
            queued_offline: true,
            visitor_name: `${data.first_name} ${data.last_name || ''}`.trim(),
          };
        }

        const errorMessage = fnError.message || 'Check-in failed. Please try again.';
        setError(errorMessage);
        return { ok: false, error: errorMessage };
      }

      if (!result.ok) {
        console.error('❌ Check-in failed:', result.errors || result.error);
        const errorMessage = result.errors?.join(', ') || result.error || 'Check-in failed';
        setError(errorMessage);
        return result;
      }

      console.log('✅ Check-in successful:', result);

      // Store check-in data for badge display
      try {
        sessionStorage.setItem('kiosk_last_checkin', JSON.stringify({
          visitor_name: result.visitor_name,
          visit_id: result.visit_id,
          badge_number: result.badge_number,
          visitor_type: data.visitor_type,
          host_name: data.host_name,
          check_in_time: result.check_in_time,
          coworking_order: result.coworking_order || null,
        }));
      } catch (_) { /* sessionStorage may be unavailable in some kiosk browsers */ }

      return result;
    } catch (err) {
      console.error('❌ Unexpected error:', err);
      
      // Queue for offline sync on any error
      console.log('📴 Error occurred - queueing for offline sync');
      try {
        await offlineQueue.enqueueEvent(data as unknown as Record<string, unknown>);
        return {
          ok: true,
          queued_offline: true,
          visitor_name: `${data.first_name} ${data.last_name || ''}`.trim(),
        };
      } catch (queueError) {
        const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
        setError(errorMessage);
        return { ok: false, error: errorMessage };
      }
    } finally {
      setIsCheckingIn(false);
    }
  }, [deviceId, offlineQueue]);

  return {
    checkIn,
    isCheckingIn,
    error,
    clearError: () => setError(null),
    // Expose offline queue state
    isOnline: offlineQueue.isOnline,
    pendingCount: offlineQueue.pendingCount,
    pendingEvents: offlineQueue.pendingEvents,
    isSyncing: offlineQueue.isSyncing,
    forceSyncNow: offlineQueue.forceSyncNow,
  };
}
