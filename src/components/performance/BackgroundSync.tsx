
import React, { useEffect } from 'react';
import { toast } from 'sonner';
import { offlineSync } from '@/utils/performance/offlineSync';

export const BackgroundSync: React.FC = () => {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      // Register background sync
      navigator.serviceWorker.ready.then(registration => {
        // Check if background sync is supported
        if ('sync' in registration && registration.sync) {
          registration.sync.register('dashboard-sync').catch(console.warn);
        } else {
          console.log('Background Sync not supported, using manual sync');
        }
      });

      // Listen for sync events
      navigator.serviceWorker.addEventListener('message', event => {
        if (event.data && event.data.type === 'SYNC_COMPLETE') {
          toast.success('Data synchronized successfully');
        } else if (event.data && event.data.type === 'SYNC_FAILED') {
          toast.error('Sync failed, will retry when online');
        }
      });
    }

    // Periodic sync check
    const syncInterval = setInterval(() => {
      if (navigator.onLine && offlineSync.getPendingCount() > 0) {
        console.log('Checking for pending sync items...');
      }
    }, 30000); // Check every 30 seconds

    return () => clearInterval(syncInterval);
  }, []);

  return null;
};
