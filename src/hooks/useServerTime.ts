// @ts-nocheck
/**
 * Server Time Management Hook
 * Provides consistent server timestamps to prevent client clock skew
 */
import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface ServerTimeHook {
  getServerTime: () => Promise<string>;
  getServerDate: () => Promise<string>;
  serverTimeISO: string | null;
  isBusinessHours: () => Promise<boolean>;
  refreshServerTime: () => Promise<void>;
  loading: boolean;
}

/**
 * Hook for managing server time operations
 * Prevents client clock skew and timezone drift issues
 */
export const useServerTime = (): ServerTimeHook => {
  const [serverTimeISO, setServerTimeISO] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  /**
   * Get current server timestamp in ISO format
   */
  const getServerTime = useCallback(async (): Promise<string> => {
    try {
      const { data, error } = await supabase.rpc('get_server_time_iso');
      
      if (error) {
        console.error('Failed to get server time:', error);
        // Fallback to client time with warning
        console.warn('Using client time as fallback - may cause clock skew issues');
        return new Date().toISOString();
      }
      
      return data;
    } catch (error) {
      console.error('Server time RPC error:', error);
      return new Date().toISOString();
    }
  }, []);

  /**
   * Get server date for "today" filtering
   */
  const getServerDate = useCallback(async (): Promise<string> => {
    try {
      const { data, error } = await supabase.rpc('get_server_date', {
        p_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      });
      
      if (error) {
        console.error('Failed to get server date:', error);
        return new Date().toISOString().split('T')[0];
      }
      
      return data;
    } catch (error) {
      console.error('Server date RPC error:', error);
      return new Date().toISOString().split('T')[0];
    }
  }, []);

  /**
   * Check if current server time is within business hours
   */
  const isBusinessHours = useCallback(async (): Promise<boolean> => {
    try {
      const { data, error } = await supabase.rpc('is_business_hours', {
        p_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        p_start_hour: 9,
        p_end_hour: 17
      });
      
      if (error) {
        console.error('Failed to check business hours:', error);
        return true; // Default to allowing operations
      }
      
      return data;
    } catch (error) {
      console.error('Business hours RPC error:', error);
      return true;
    }
  }, []);

  /**
   * Refresh cached server time
   */
  const refreshServerTime = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const time = await getServerTime();
      setServerTimeISO(time);
    } finally {
      setLoading(false);
    }
  }, [getServerTime]);

  /**
   * Auto-refresh server time on mount
   */
  useEffect(() => {
    refreshServerTime();
    
    // Optional: Periodic refresh every 5 minutes
    const interval = setInterval(refreshServerTime, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [refreshServerTime]);

  return {
    getServerTime,
    getServerDate,
    serverTimeISO,
    isBusinessHours,
    refreshServerTime,
    loading
  };
};

/**
 * Utility functions for replacing client-side Date operations
 */
export const ServerTimeUtils = {
  /**
   * Get server time for database operations (replaces new Date().toISOString())
   */
  async getTimestamp(): Promise<string> {
    try {
      const { data, error } = await supabase.rpc('get_server_time_iso');
      
      if (error) {
        console.warn('Server time fallback to client time:', error);
        return new Date().toISOString();
      }
      
      return data;
    } catch (error) {
      console.warn('Server time error, using client time:', error);
      return new Date().toISOString();
    }
  },

  /**
   * Get server date for filtering (replaces new Date().toISOString().split('T')[0])
   */
  async getDate(): Promise<string> {
    try {
      const { data, error } = await supabase.rpc('get_server_date');
      
      if (error) {
        console.warn('Server date fallback to client date:', error);
        return new Date().toISOString().split('T')[0];
      }
      
      return data;
    } catch (error) {
      console.warn('Server date error, using client date:', error);
      return new Date().toISOString().split('T')[0];
    }
  },

  /**
   * Batch get multiple timestamps for consistency
   */
  async getBatchTimestamps(count: number = 1): Promise<string[]> {
    const timestamp = await this.getTimestamp();
    return Array(count).fill(timestamp);
  }
};

/**
 * Higher-order component for server time injection
 */
// HOC removed to prevent JSX in .ts file
// If needed, create a separate withServerTime.tsx file

// Export for console debugging
if (typeof window !== 'undefined') {
  (window as any).ServerTimeUtils = ServerTimeUtils;
  console.log('🕐 Server time utilities available at window.ServerTimeUtils');
}