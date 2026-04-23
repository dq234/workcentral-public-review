/**
 * Offline Attendance Queue Service
 * Uses IndexedDB to store clock-in/out attempts made while offline
 * Implements background sync when connection is restored
 */

const DB_NAME = 'workcentral-offline';
const DB_VERSION = 1;
const STORE_NAME = 'attendance-queue';

export interface OfflineAttendanceRecord {
  id: string;
  employeeId: string;
  workspaceId: string;
  action: 'check_in' | 'check_out';
  timestamp: string;
  latitude?: number;
  longitude?: number;
  accuracy?: number;
  deviceInfo?: {
    userAgent: string;
    platform: string;
    language: string;
  };
  syncStatus: 'pending' | 'syncing' | 'synced' | 'failed';
  syncAttempts: number;
  createdAt: string;
  errorMessage?: string;
}

class OfflineAttendanceQueueService {
  private db: IDBDatabase | null = null;
  private isInitialized = false;

  async init(): Promise<void> {
    if (this.isInitialized) return;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        console.error('IndexedDB error:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        this.isInitialized = true;
        console.log('[OfflineQueue] IndexedDB initialized');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('syncStatus', 'syncStatus', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
          console.log('[OfflineQueue] Object store created');
        }
      };
    });
  }

  async addRecord(record: Omit<OfflineAttendanceRecord, 'id' | 'syncStatus' | 'syncAttempts' | 'createdAt'>): Promise<OfflineAttendanceRecord> {
    await this.init();
    if (!this.db) throw new Error('Database not initialized');

    const newRecord: OfflineAttendanceRecord = {
      ...record,
      id: crypto.randomUUID(),
      syncStatus: 'pending',
      syncAttempts: 0,
      createdAt: new Date().toISOString(),
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.add(newRecord);

      request.onsuccess = () => {
        console.log('[OfflineQueue] Record added:', newRecord.id);
        resolve(newRecord);
      };

      request.onerror = () => {
        console.error('[OfflineQueue] Add error:', request.error);
        reject(request.error);
      };
    });
  }

  async getPendingRecords(): Promise<OfflineAttendanceRecord[]> {
    await this.init();
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index('syncStatus');
      const request = index.getAll(IDBKeyRange.only('pending'));

      request.onsuccess = () => {
        resolve(request.result || []);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  async getAllRecords(): Promise<OfflineAttendanceRecord[]> {
    await this.init();
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result || []);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  async updateRecord(id: string, updates: Partial<OfflineAttendanceRecord>): Promise<void> {
    await this.init();
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const getRequest = store.get(id);

      getRequest.onsuccess = () => {
        const record = getRequest.result;
        if (!record) {
          reject(new Error('Record not found'));
          return;
        }

        const updatedRecord = { ...record, ...updates };
        const putRequest = store.put(updatedRecord);

        putRequest.onsuccess = () => resolve();
        putRequest.onerror = () => reject(putRequest.error);
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async deleteRecord(id: string): Promise<void> {
    await this.init();
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async clearSyncedRecords(): Promise<void> {
    await this.init();
    if (!this.db) throw new Error('Database not initialized');

    const records = await this.getAllRecords();
    const syncedRecords = records.filter(r => r.syncStatus === 'synced');

    for (const record of syncedRecords) {
      await this.deleteRecord(record.id);
    }

    console.log(`[OfflineQueue] Cleared ${syncedRecords.length} synced records`);
  }

  async getQueueCount(): Promise<{ pending: number; failed: number; synced: number }> {
    const records = await this.getAllRecords();
    return {
      pending: records.filter(r => r.syncStatus === 'pending').length,
      failed: records.filter(r => r.syncStatus === 'failed').length,
      synced: records.filter(r => r.syncStatus === 'synced').length,
    };
  }
}

export const offlineAttendanceQueue = new OfflineAttendanceQueueService();
