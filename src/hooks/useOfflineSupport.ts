
import { useState, useEffect } from 'react';
import { offlineSync } from '@/utils/performance/offlineSync';

interface OfflineState {
  isOnline: boolean;
  pendingSync: number;
  lastSyncAttempt: Date | null;
}

export const useOfflineSupport = () => {
  const [state, setState] = useState<OfflineState>({
    isOnline: navigator.onLine,
    pendingSync: 0,
    lastSyncAttempt: null
  });

  useEffect(() => {
    const updateState = () => {
      setState(prev => ({
        ...prev,
        isOnline: navigator.onLine,
        pendingSync: offlineSync.getPendingCount()
      }));
    };

    // Initial state
    updateState();

    // Event listeners
    window.addEventListener('online', updateState);
    window.addEventListener('offline', updateState);

    // Periodic updates
    const interval = setInterval(updateState, 5000);

    return () => {
      window.removeEventListener('online', updateState);
      window.removeEventListener('offline', updateState);
      clearInterval(interval);
    };
  }, []);

  const addToSync = (action: string, data: any) => {
    const syncId = offlineSync.addToSync(action, data);
    setState(prev => ({
      ...prev,
      pendingSync: offlineSync.getPendingCount(),
      lastSyncAttempt: new Date()
    }));
    return syncId;
  };

  const clearPendingSync = () => {
    offlineSync.clearPendingSync();
    setState(prev => ({
      ...prev,
      pendingSync: 0
    }));
  };

  return {
    ...state,
    addToSync,
    clearPendingSync
  };
};
