/**
 * useAttendanceOfflineSync Hook
 * Manages offline attendance queue and background synchronization
 * Separate from LMS offline sync (useOfflineSync)
 */

import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { offlineAttendanceQueue, OfflineAttendanceRecord } from '@/services/pwa/offlineAttendanceQueue';
import { toast } from 'sonner';
import { useAuth } from './useAuth';

export type AttendanceSyncStatus = 'online' | 'offline' | 'syncing';

export interface AttendanceOfflineSyncState {
  isOnline: boolean;
  syncStatus: AttendanceSyncStatus;
  pendingCount: number;
  failedCount: number;
  lastSyncTime: Date | null;
}

export const useAttendanceOfflineSync = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState<AttendanceSyncStatus>(navigator.onLine ? 'online' : 'offline');
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setSyncStatus('online');
      console.log('[AttendanceOfflineSync] Connection restored');
      // Trigger sync when coming back online
      syncPendingRecords();
    };

    const handleOffline = () => {
      setIsOnline(false);
      setSyncStatus('offline');
      console.log('[AttendanceOfflineSync] Connection lost');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Fetch queue counts
  const { data: queueCounts = { pending: 0, failed: 0, synced: 0 }, refetch: refetchCounts } = useQuery({
    queryKey: ['attendance-offline-queue-counts'],
    queryFn: () => offlineAttendanceQueue.getQueueCount(),
    staleTime: 10000,
    refetchInterval: 30000,
  });

  // Add record to offline queue
  const addToQueue = useCallback(async (
    employeeId: string,
    workspaceId: string,
    action: 'check_in' | 'check_out',
    location?: GeolocationPosition
  ) => {
    try {
      const record = await offlineAttendanceQueue.addRecord({
        employeeId,
        workspaceId,
        action,
        timestamp: new Date().toISOString(),
        latitude: location?.coords.latitude,
        longitude: location?.coords.longitude,
        accuracy: location?.coords.accuracy,
        deviceInfo: {
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          language: navigator.language,
        },
      });

      await refetchCounts();
      toast.info('Saved offline - will sync when connected');
      
      return record;
    } catch (error) {
      console.error('[AttendanceOfflineSync] Failed to add to queue:', error);
      toast.error('Failed to save offline record');
      throw error;
    }
  }, [refetchCounts]);

  // Sync pending records to server
  const syncPendingRecords = useCallback(async () => {
    if (!isOnline) {
      console.log('[AttendanceOfflineSync] Cannot sync - offline');
      return { synced: 0, failed: 0 };
    }

    const pending = await offlineAttendanceQueue.getPendingRecords();
    if (pending.length === 0) {
      console.log('[AttendanceOfflineSync] No pending records to sync');
      return { synced: 0, failed: 0 };
    }

    setSyncStatus('syncing');
    console.log(`[AttendanceOfflineSync] Syncing ${pending.length} records...`);

    let synced = 0;
    let failed = 0;

    for (const record of pending) {
      try {
        await offlineAttendanceQueue.updateRecord(record.id, {
          syncStatus: 'syncing',
          syncAttempts: record.syncAttempts + 1,
        });

        // Call the secure clock function
        const { data, error } = await supabase.functions.invoke('attendance-clock', {
          body: {
            action: record.action,
            employee_id: record.employeeId,
            workspace_id: record.workspaceId,
            mode: 'remote',
            location: record.latitude && record.longitude 
              ? { latitude: record.latitude, longitude: record.longitude }
              : undefined,
            notes: 'Synced from offline queue',
            offline_timestamp: record.timestamp,
          },
        });

        if (error) throw error;

        await offlineAttendanceQueue.updateRecord(record.id, {
          syncStatus: 'synced',
        });

        synced++;
        console.log(`[AttendanceOfflineSync] Synced record ${record.id}`);

      } catch (error) {
        console.error(`[AttendanceOfflineSync] Failed to sync record ${record.id}:`, error);
        
        await offlineAttendanceQueue.updateRecord(record.id, {
          syncStatus: 'failed',
          errorMessage: String(error),
        });

        failed++;
      }
    }

    // Cleanup synced records
    await offlineAttendanceQueue.clearSyncedRecords();
    await refetchCounts();

    setSyncStatus('online');
    setLastSyncTime(new Date());

    // Refresh attendance records
    queryClient.invalidateQueries({ queryKey: ['attendance-records'] });

    if (synced > 0) {
      toast.success(`Synced ${synced} attendance record${synced > 1 ? 's' : ''}`);
    }

    if (failed > 0) {
      toast.error(`Failed to sync ${failed} record${failed > 1 ? 's' : ''}`);
    }

    return { synced, failed };
  }, [isOnline, refetchCounts, queryClient]);

  // Manual sync trigger
  const triggerSync = useMutation({
    mutationFn: syncPendingRecords,
    onSuccess: (result) => {
      console.log('[AttendanceOfflineSync] Manual sync complete:', result);
    },
  });

  // Auto-sync on mount if online and has pending
  useEffect(() => {
    if (isOnline && queueCounts.pending > 0) {
      syncPendingRecords();
    }
  }, [isOnline]);

  return {
    // State
    isOnline,
    syncStatus,
    pendingCount: queueCounts.pending,
    failedCount: queueCounts.failed,
    lastSyncTime,
    
    // Actions
    addToQueue,
    syncPendingRecords,
    triggerSync: triggerSync.mutate,
    isSyncing: triggerSync.isPending,
    
    // For UI
    hasOfflineData: queueCounts.pending > 0 || queueCounts.failed > 0,
  };
};
