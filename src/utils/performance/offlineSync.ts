interface SyncItem {
  id: string;
  action: string;
  data: any;
  timestamp: number;
  retryCount: number;
}

class OfflineSync {
  private pendingSync: SyncItem[] = [];
  private isOnline: boolean = navigator.onLine;
  private syncInProgress: boolean = false;

  constructor() {
    this.loadPendingSync();
    this.setupEventListeners();
  }

  private setupEventListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.processPendingSync();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
    });

    // Background sync support (fallback to manual sync if not supported)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(registration => {
        // Check if background sync is supported
        if ('sync' in registration && registration.sync) {
          registration.sync.register('background-sync').catch(() => {
            console.log('Background sync not supported, using manual sync');
          });
        } else {
          console.log('Background Sync API not available in this browser');
        }
      }).catch(() => {
        console.log('Service worker not available');
      });
    }
  }

  addToSync(action: string, data: any): string {
    const id = `sync_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const syncItem: SyncItem = {
      id,
      action,
      data,
      timestamp: Date.now(),
      retryCount: 0
    };

    this.pendingSync.push(syncItem);
    this.savePendingSync();

    if (this.isOnline) {
      this.processPendingSync();
    }

    return id;
  }

  private async processPendingSync() {
    if (this.syncInProgress || !this.isOnline || this.pendingSync.length === 0) {
      return;
    }

    this.syncInProgress = true;

    for (let i = this.pendingSync.length - 1; i >= 0; i--) {
      const item = this.pendingSync[i];
      
      try {
        await this.syncItem(item);
        this.pendingSync.splice(i, 1);
      } catch (error) {
        console.warn(`Sync failed for item ${item.id}:`, error);
        item.retryCount++;
        
        // Remove items that have failed too many times
        if (item.retryCount > 3) {
          this.pendingSync.splice(i, 1);
        }
      }
    }

    this.savePendingSync();
    this.syncInProgress = false;
  }

  private async syncItem(item: SyncItem): Promise<void> {
    switch (item.action) {
      case 'dashboard_update':
        return this.syncDashboardData(item.data);
      case 'booking_create':
        return this.syncBookingData(item.data);
      case 'user_preferences':
        return this.syncUserPreferences(item.data);
      default:
        console.warn(`Unknown sync action: ${item.action}`);
    }
  }

  private async syncDashboardData(data: any): Promise<void> {
    // Implement dashboard data sync
    const response = await fetch('/api/dashboard/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error(`Sync failed: ${response.statusText}`);
    }
  }

  private async syncBookingData(data: any): Promise<void> {
    // Implement booking data sync
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error(`Booking sync failed: ${response.statusText}`);
    }
  }

  private async syncUserPreferences(data: any): Promise<void> {
    // Implement user preferences sync
    const response = await fetch('/api/user/preferences', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error(`Preferences sync failed: ${response.statusText}`);
    }
  }

  private loadPendingSync() {
    try {
      const stored = localStorage.getItem('pendingSync');
      if (stored) {
        this.pendingSync = JSON.parse(stored);
      }
    } catch (error) {
      console.warn('Failed to load pending sync items:', error);
      this.pendingSync = [];
    }
  }

  private savePendingSync() {
    try {
      localStorage.setItem('pendingSync', JSON.stringify(this.pendingSync));
    } catch (error) {
      console.warn('Failed to save pending sync items:', error);
    }
  }

  getPendingCount(): number {
    return this.pendingSync.length;
  }

  clearPendingSync() {
    this.pendingSync = [];
    this.savePendingSync();
  }
}

export const offlineSync = new OfflineSync();
