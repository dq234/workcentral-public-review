
import { smartCache } from '@/utils/cache/smartCache';
import { offlineSync } from './offlineSync';

interface SyncConfig {
  immediate?: boolean;
  priority?: 'high' | 'medium' | 'low';
  cache?: boolean;
}

export class DataSyncManager {
  private static instance: DataSyncManager;
  private syncQueue: Map<string, any> = new Map();

  static getInstance(): DataSyncManager {
    if (!DataSyncManager.instance) {
      DataSyncManager.instance = new DataSyncManager();
    }
    return DataSyncManager.instance;
  }

  async syncDashboardData(data: any, config: SyncConfig = {}) {
    const {
      immediate = false,
      priority = 'medium',
      cache = true
    } = config;

    // Cache the data immediately for offline access
    if (cache) {
      smartCache.set('dashboard', 'current', data);
    }

    if (navigator.onLine && immediate) {
      try {
        await this.uploadDashboardData(data);
      } catch (error) {
        console.warn('Immediate sync failed, adding to offline queue:', error);
        offlineSync.addToSync('dashboard_update', data);
      }
    } else {
      offlineSync.addToSync('dashboard_update', data);
    }
  }

  async syncUserPreferences(preferences: any) {
    // Always cache user preferences
    smartCache.set('user', 'preferences', preferences);

    if (navigator.onLine) {
      try {
        await this.uploadUserPreferences(preferences);
      } catch (error) {
        offlineSync.addToSync('user_preferences', preferences);
      }
    } else {
      offlineSync.addToSync('user_preferences', preferences);
    }
  }

  async syncBookingData(booking: any) {
    // Cache booking for offline access
    const existingBookings = smartCache.get('bookings', 'list') || [];
    const updatedBookings = Array.isArray(existingBookings) ? [...existingBookings, booking] : [booking];
    smartCache.set('bookings', 'list', updatedBookings);

    if (navigator.onLine) {
      try {
        await this.uploadBookingData(booking);
      } catch (error) {
        offlineSync.addToSync('booking_create', booking);
      }
    } else {
      offlineSync.addToSync('booking_create', booking);
    }
  }

  // Background data refresh
  async refreshDashboardData() {
    if (!navigator.onLine) {
      // Return cached data when offline
      return smartCache.get('dashboard', 'current');
    }

    try {
      const freshData = await this.fetchDashboardData();
      smartCache.set('dashboard', 'current', freshData);
      return freshData;
    } catch (error) {
      console.warn('Failed to refresh dashboard data:', error);
      // Return cached data as fallback
      return smartCache.get('dashboard', 'current');
    }
  }

  private async uploadDashboardData(data: any): Promise<void> {
    const response = await fetch('/api/dashboard/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error(`Dashboard sync failed: ${response.statusText}`);
    }
  }

  private async uploadUserPreferences(preferences: any): Promise<void> {
    const response = await fetch('/api/user/preferences', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(preferences)
    });

    if (!response.ok) {
      throw new Error(`Preferences sync failed: ${response.statusText}`);
    }
  }

  private async uploadBookingData(booking: any): Promise<void> {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(booking)
    });

    if (!response.ok) {
      throw new Error(`Booking sync failed: ${response.statusText}`);
    }
  }

  private async fetchDashboardData(): Promise<any> {
    const response = await fetch('/api/dashboard/data');
    if (!response.ok) {
      throw new Error(`Failed to fetch dashboard data: ${response.statusText}`);
    }
    return response.json();
  }
}

export const dataSyncManager = DataSyncManager.getInstance();
