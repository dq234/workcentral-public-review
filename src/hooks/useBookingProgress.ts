
import { useState, useEffect, useCallback } from 'react';

interface BookingProgress {
  step: number;
  data: any;
  timestamp: number;
}

export const useBookingProgress = (sessionKey: string = 'booking-progress') => {
  const [progress, setProgress] = useState<BookingProgress | null>(null);

  // Load saved progress on mount
  useEffect(() => {
    const saved = localStorage.getItem(sessionKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Only restore if saved within last 24 hours
        if (Date.now() - parsed.timestamp < 24 * 60 * 60 * 1000) {
          setProgress(parsed);
        } else {
          localStorage.removeItem(sessionKey);
        }
      } catch (error) {
        console.error('Error loading booking progress:', error);
        localStorage.removeItem(sessionKey);
      }
    }
  }, [sessionKey]);

  const saveProgress = useCallback((step: number, data: any) => {
    const progressData: BookingProgress = {
      step,
      data,
      timestamp: Date.now()
    };
    
    setProgress(progressData);
    localStorage.setItem(sessionKey, JSON.stringify(progressData));
  }, [sessionKey]);

  const clearProgress = useCallback(() => {
    setProgress(null);
    localStorage.removeItem(sessionKey);
  }, [sessionKey]);

  const hasProgress = useCallback(() => {
    return progress !== null;
  }, [progress]);

  return {
    progress,
    saveProgress,
    clearProgress,
    hasProgress
  };
};
