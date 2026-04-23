import { useState, useEffect, useCallback } from 'react';
import { logger } from '@/lib/logger';

interface PersistedFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  visitorType: 'business' | 'interview' | 'delivery' | 'service_provider' | 'vip' | 'other';
  purposeOfVisit: string;
  locationId: string;
  workspaceId: string;
  hostName: string;
  hostId: string;
  step: number;
  timestamp: number; // To check if data is stale
}

const STORAGE_KEY = 'kiosk_progress';
const EXPIRY_TIME = 30 * 60 * 1000; // 30 minutes

export const useKioskProgressPersistence = () => {
  const [hasRestoredData, setHasRestoredData] = useState(false);

  /**
   * Save progress to localStorage
   */
  const saveProgress = useCallback((data: Partial<PersistedFormData>) => {
    try {
      const progressData: PersistedFormData = {
        ...data as PersistedFormData,
        timestamp: Date.now()
      };
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progressData));
      
      logger.debug('Kiosk progress saved', {
        step: data.step,
        hasEmail: !!data.email,
        hasLocation: !!data.locationId
      });
    } catch (error) {
      logger.error('Failed to save kiosk progress', { error });
    }
  }, []);

  /**
   * Restore progress from localStorage
   */
  const restoreProgress = useCallback((): PersistedFormData | null => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      
      if (!stored) {
        return null;
      }

      const data: PersistedFormData = JSON.parse(stored);
      const age = Date.now() - data.timestamp;

      // Check if data is stale (older than 30 minutes)
      if (age > EXPIRY_TIME) {
        logger.info('Kiosk progress expired, clearing old data', {
          age: Math.round(age / 1000 / 60) + ' minutes'
        });
        clearProgress();
        return null;
      }

      logger.info('Kiosk progress restored', {
        step: data.step,
        age: Math.round(age / 1000) + ' seconds',
        hasEmail: !!data.email
      });

      setHasRestoredData(true);
      return data;
    } catch (error) {
      logger.error('Failed to restore kiosk progress', { error });
      clearProgress(); // Clear corrupted data
      return null;
    }
  }, []);

  /**
   * Clear saved progress
   */
  const clearProgress = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      setHasRestoredData(false);
      logger.debug('Kiosk progress cleared');
    } catch (error) {
      logger.error('Failed to clear kiosk progress', { error });
    }
  }, []);

  /**
   * Check if there's restorable progress
   */
  const hasStoredProgress = useCallback((): boolean => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return false;

      const data: PersistedFormData = JSON.parse(stored);
      const age = Date.now() - data.timestamp;

      return age <= EXPIRY_TIME;
    } catch {
      return false;
    }
  }, []);

  return {
    saveProgress,
    restoreProgress,
    clearProgress,
    hasStoredProgress,
    hasRestoredData
  };
};
