
import { useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useRealTimeActivities } from './useRealTimeActivities';

export const useLiveUpdates = () => {
  const { user } = useAuth();
  const { logActivity } = useRealTimeActivities();

  // Auto-log common user activities
  const logUserActivity = useCallback(async (type: string, description: string, metadata?: any) => {
    if (user?.id) {
      await logActivity(type, description, metadata);
    }
  }, [user?.id, logActivity]);

  // Auto-create notifications for important events
  const createNotification = useCallback(async (
    title: string,
    message: string,
    type: 'info' | 'success' | 'warning' | 'error' = 'info',
    category: 'system' | 'service' | 'billing' | 'security' | 'general' = 'general'
  ) => {
    if (user?.id) {
      console.log('Creating notification:', { title, message, type, category });
      // Mock notification creation for now
      return { success: true, id: Date.now().toString() };
    }
  }, [user?.id]);

  // Listen for page visibility changes to log activity
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        logUserActivity('page_hidden', 'User switched away from the application');
      } else {
        logUserActivity('page_visible', 'User returned to the application');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [logUserActivity]);

  // Listen for online/offline status
  useEffect(() => {
    const handleOnline = () => {
      logUserActivity('connection_restored', 'Internet connection restored');
      createNotification(
        'Connection Restored',
        'Your internet connection has been restored.',
        'success',
        'system'
      );
    };

    const handleOffline = () => {
      logUserActivity('connection_lost', 'Internet connection lost');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [logUserActivity, createNotification]);

  // Log session start
  useEffect(() => {
    if (user?.id) {
      logUserActivity('session_start', 'User session started', {
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
      });
    }
  }, [user?.id, logUserActivity]);

  return {
    logUserActivity,
    createNotification,
    notifications: [],
    systemEvents: [],
    unreadCount: 0
  };
};
