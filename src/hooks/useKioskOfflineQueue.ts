/**
 * useKioskOfflineQueue Hook
 * Provides offline-first queue management for kiosk check-ins
 * Stores pending events in localStorage and retries when online
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface PendingKioskEvent {
  id: string;
  dedupe_key: string;
  workspace_id: string;
  location_id: string;
  payload: Record<string, unknown>;
  created_at: string;
  attempts: number;
  last_error?: string;
}

interface OfflineQueueState {
  pendingEvents: PendingKioskEvent[];
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncAt: string | null;
}

const STORAGE_KEY_PREFIX = 'kiosk_pending_events';
const MAX_RETRY_ATTEMPTS = 5;
const RETRY_INTERVAL_MS = 30000; // 30 seconds
const SYNC_BATCH_SIZE = 5;

// Generate deterministic dedupe key client-side
async function generateClientDedupeKey(
  workspaceId: string,
  email: string | undefined,
  phone: string | undefined
): Promise<string> {
  const checkInDate = new Date().toISOString().split('T')[0];
  const input = `${workspaceId}|${(email || 'no-email').toLowerCase().trim()}|${(phone || 'no-phone').replace(/[^0-9+]/g, '')}|${checkInDate}`;
  
  // Use Web Crypto API for SHA-256
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function getStorageKey(workspaceId: string, deviceId?: string): string {
  return `${STORAGE_KEY_PREFIX}:${workspaceId}:${deviceId || 'default'}`;
}

function loadPendingEvents(workspaceId: string, deviceId?: string): PendingKioskEvent[] {
  try {
    const key = getStorageKey(workspaceId, deviceId);
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Failed to load pending events:', error);
    return [];
  }
}

function savePendingEvents(events: PendingKioskEvent[], workspaceId: string, deviceId?: string): void {
  try {
    const key = getStorageKey(workspaceId, deviceId);
    localStorage.setItem(key, JSON.stringify(events));
  } catch (error) {
    console.error('Failed to save pending events:', error);
  }
}

export function useKioskOfflineQueue(workspaceId: string, deviceId?: string) {
  const [state, setState] = useState<OfflineQueueState>({
    pendingEvents: [],
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isSyncing: false,
    lastSyncAt: null,
  });

  const syncIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMountedRef = useRef(true);

  // Load pending events on mount
  useEffect(() => {
    if (workspaceId) {
      const events = loadPendingEvents(workspaceId, deviceId);
      setState(prev => ({ ...prev, pendingEvents: events }));
    }
  }, [workspaceId, deviceId]);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => {
      console.log('📶 Connection restored');
      setState(prev => ({ ...prev, isOnline: true }));
    };

    const handleOffline = () => {
      console.log('📴 Connection lost');
      setState(prev => ({ ...prev, isOnline: false }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Sync pending events when online
  const syncPendingEvents = useCallback(async () => {
    if (!state.isOnline || state.isSyncing || state.pendingEvents.length === 0) {
      return;
    }

    setState(prev => ({ ...prev, isSyncing: true }));

    const eventsToSync = state.pendingEvents
      .filter(e => e.attempts < MAX_RETRY_ATTEMPTS)
      .slice(0, SYNC_BATCH_SIZE);

    const results: { success: string[]; failed: string[] } = { success: [], failed: [] };

    for (const event of eventsToSync) {
      try {
        const { data, error } = await supabase.functions.invoke('kiosk-checkin', {
          body: {
            ...event.payload,
            client_dedupe_key: event.dedupe_key,
            kiosk_device_id: deviceId,
          },
        });

        if (error) {
          throw new Error(error.message);
        }

        if (data?.ok) {
          results.success.push(event.id);
          console.log(`✅ Synced pending event ${event.id} (deduped: ${data.deduped})`);
        } else {
          throw new Error(data?.error || 'Unknown error');
        }
      } catch (error) {
        console.error(`❌ Failed to sync event ${event.id}:`, error);
        results.failed.push(event.id);
      }
    }

    if (!isMountedRef.current) return;

    // Update pending events
    setState(prev => {
      const updatedEvents = prev.pendingEvents
        .filter(e => !results.success.includes(e.id))
        .map(e => {
          if (results.failed.includes(e.id)) {
            return {
              ...e,
              attempts: e.attempts + 1,
              last_error: 'Sync failed',
            };
          }
          return e;
        })
        .filter(e => e.attempts < MAX_RETRY_ATTEMPTS);

      savePendingEvents(updatedEvents, workspaceId, deviceId);

      return {
        ...prev,
        pendingEvents: updatedEvents,
        isSyncing: false,
        lastSyncAt: new Date().toISOString(),
      };
    });
  }, [state.isOnline, state.isSyncing, state.pendingEvents, workspaceId, deviceId]);

  // Set up periodic sync
  useEffect(() => {
    isMountedRef.current = true;

    // Initial sync attempt
    if (state.isOnline && state.pendingEvents.length > 0) {
      syncPendingEvents();
    }

    // Set up interval
    syncIntervalRef.current = setInterval(() => {
      syncPendingEvents();
    }, RETRY_INTERVAL_MS);

    return () => {
      isMountedRef.current = false;
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
    };
  }, [syncPendingEvents, state.isOnline, state.pendingEvents.length]);

  // Add event to queue (used when offline or as fallback)
  const enqueueEvent = useCallback(async (payload: Record<string, unknown>): Promise<string> => {
    const dedupeKey = await generateClientDedupeKey(
      workspaceId,
      payload.email as string | undefined,
      payload.phone as string | undefined
    );

    // Check if already queued
    const existingEvent = state.pendingEvents.find(e => e.dedupe_key === dedupeKey);
    if (existingEvent) {
      console.log('Event already queued:', dedupeKey);
      return existingEvent.id;
    }

    const newEvent: PendingKioskEvent = {
      id: `pending_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      dedupe_key: dedupeKey,
      workspace_id: workspaceId,
      location_id: payload.location_id as string,
      payload,
      created_at: new Date().toISOString(),
      attempts: 0,
    };

    setState(prev => {
      const updatedEvents = [...prev.pendingEvents, newEvent];
      savePendingEvents(updatedEvents, workspaceId, deviceId);
      return { ...prev, pendingEvents: updatedEvents };
    });

    console.log('📥 Event enqueued for offline sync:', newEvent.id);
    return newEvent.id;
  }, [workspaceId, deviceId, state.pendingEvents]);

  // Remove event from queue (manual clear)
  const removeEvent = useCallback((eventId: string) => {
    setState(prev => {
      const updatedEvents = prev.pendingEvents.filter(e => e.id !== eventId);
      savePendingEvents(updatedEvents, workspaceId, deviceId);
      return { ...prev, pendingEvents: updatedEvents };
    });
  }, [workspaceId, deviceId]);

  // Clear all pending events
  const clearQueue = useCallback(() => {
    setState(prev => {
      savePendingEvents([], workspaceId, deviceId);
      return { ...prev, pendingEvents: [] };
    });
  }, [workspaceId, deviceId]);

  // Force sync now
  const forceSyncNow = useCallback(() => {
    syncPendingEvents();
  }, [syncPendingEvents]);

  return {
    pendingEvents: state.pendingEvents,
    pendingCount: state.pendingEvents.length,
    isOnline: state.isOnline,
    isSyncing: state.isSyncing,
    lastSyncAt: state.lastSyncAt,
    enqueueEvent,
    removeEvent,
    clearQueue,
    forceSyncNow,
    generateDedupeKey: generateClientDedupeKey,
  };
}
