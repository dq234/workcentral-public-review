// @ts-nocheck
/**
 * Notification Queue Management Hook
 * Provides interface to monitor and manage the notification queue system
 */
import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface NotificationQueueStats {
  status: 'pending' | 'processing' | 'sent' | 'failed' | 'cancelled';
  count: number;
  oldest_created_at: string | null;
  newest_created_at: string | null;
}

interface NotificationQueueHook {
  stats: NotificationQueueStats[];
  isLoading: boolean;
  refreshStats: () => Promise<void>;
  triggerProcessing: (forceAll?: boolean) => Promise<void>;
  processingLoading: boolean;
}

/**
 * Hook for managing notification queue operations
 * Provides stats, manual processing triggers, and real-time updates
 */
export const useNotificationQueue = (): NotificationQueueHook => {
  const [stats, setStats] = useState<NotificationQueueStats[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [processingLoading, setProcessingLoading] = useState(false);
  const { toast } = useToast();

  /**
   * Fetch notification queue statistics
   */
  const refreshStats = useCallback(async () => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase.rpc('get_notification_queue_stats');
      
      if (error) {
        console.error('Failed to fetch notification queue stats:', error);
        toast({
          title: 'Error',
          description: 'Failed to load notification queue statistics',
          variant: 'destructive',
        });
        return;
      }
      
      setStats(data || []);
    } catch (error) {
      console.error('Notification queue stats error:', error);
      toast({
        title: 'Error',
        description: 'An error occurred while fetching queue statistics',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  /**
   * Manually trigger notification processing
   */
  const triggerProcessing = useCallback(async (forceAll = false) => {
    try {
      setProcessingLoading(true);
      
      const { data, error } = await supabase.rpc('trigger_notification_processing', {
        p_force_all: forceAll
      });
      
      if (error) {
        console.error('Failed to trigger notification processing:', error);
        toast({
          title: 'Error', 
          description: 'Failed to trigger notification processing',
          variant: 'destructive',
        });
        return;
      }
      
      // Show processing results
      const result = data as {
        processed_count: number;
        success_count: number;
        failed_count: number;
      };
      
      toast({
        title: 'Processing Complete',
        description: `Processed: ${result.processed_count}, Success: ${result.success_count}, Failed: ${result.failed_count}`,
        variant: result.failed_count > 0 ? 'destructive' : 'default',
      });
      
      // Refresh stats after processing
      await refreshStats();
      
    } catch (error) {
      console.error('Notification processing trigger error:', error);
      toast({
        title: 'Error',
        description: 'An error occurred while processing notifications',
        variant: 'destructive',
      });
    } finally {
      setProcessingLoading(false);
    }
  }, [toast, refreshStats]);

  /**
   * Auto-refresh stats periodically
   */
  useEffect(() => {
    // Initial load
    refreshStats();
    
    // Set up periodic refresh every 30 seconds
    const interval = setInterval(refreshStats, 30000);
    
    return () => clearInterval(interval);
  }, [refreshStats]);

  /**
   * Subscribe to notification queue changes
   */
  useEffect(() => {
    // Subscribe to changes in notification_queue table
    const subscription = supabase
      .channel('notification_queue_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notification_queue'
        },
        () => {
          // Refresh stats when queue changes
          refreshStats();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [refreshStats]);

  return {
    stats,
    isLoading,
    refreshStats,
    triggerProcessing,
    processingLoading,
  };
};

/**
 * Utility functions for notification queue management
 */
export const NotificationQueueUtils = {
  /**
   * Get total pending notifications count
   */
  getPendingCount: (stats: NotificationQueueStats[]) => {
    const pendingStats = stats.find(s => s.status === 'pending');
    return pendingStats?.count || 0;
  },

  /**
   * Get total failed notifications count
   */
  getFailedCount: (stats: NotificationQueueStats[]) => {
    const failedStats = stats.find(s => s.status === 'failed');
    return failedStats?.count || 0;
  },

  /**
   * Check if queue has issues (failed notifications or old pending ones)
   */
  hasQueueIssues: (stats: NotificationQueueStats[]) => {
    const failedCount = NotificationQueueUtils.getFailedCount(stats);
    const pendingStats = stats.find(s => s.status === 'pending');
    
    if (failedCount > 0) return true;
    
    // Check if there are pending notifications older than 5 minutes
    if (pendingStats && pendingStats.oldest_created_at) {
      const oldestTime = new Date(pendingStats.oldest_created_at);
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      return oldestTime < fiveMinutesAgo;
    }
    
    return false;
  },

  /**
   * Get queue health status
   */
  getQueueHealth: (stats: NotificationQueueStats[]) => {
    if (NotificationQueueUtils.hasQueueIssues(stats)) {
      return { status: 'warning', message: 'Queue has failed or delayed notifications' };
    }
    
    const pendingCount = NotificationQueueUtils.getPendingCount(stats);
    if (pendingCount > 50) {
      return { status: 'warning', message: 'Queue is backed up with many pending notifications' };
    }
    
    return { status: 'healthy', message: 'Queue is operating normally' };
  },

  /**
   * Format notification queue stats for display
   */
  formatStats: (stats: NotificationQueueStats[]) => {
    return stats.map(stat => ({
      ...stat,
      statusLabel: NotificationQueueUtils.getStatusLabel(stat.status),
      oldestAge: stat.oldest_created_at 
        ? NotificationQueueUtils.getTimeAgo(stat.oldest_created_at)
        : null,
    }));
  },

  /**
   * Get human-readable status label
   */
  getStatusLabel: (status: string) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'processing': return 'Processing';
      case 'sent': return 'Sent';
      case 'failed': return 'Failed';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  },

  /**
   * Get time ago string
   */
  getTimeAgo: (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now.getTime() - time.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays}d ago`;
    if (diffHours > 0) return `${diffHours}h ago`;
    if (diffMins > 0) return `${diffMins}m ago`;
    return 'Just now';
  },
};