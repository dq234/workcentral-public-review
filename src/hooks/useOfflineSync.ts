import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface OfflineContent {
  id: string;
  content_type: 'course' | 'lesson' | 'video' | 'document' | 'quiz';
  content_id: string;
  content_data: any;
  file_urls: string[];
  cache_key: string;
  expires_at?: string;
  size_bytes: number;
  is_synced: boolean;
}

interface SyncQueueItem {
  id: string;
  action_type: 'progress_update' | 'course_enroll' | 'lesson_complete' | 'quiz_submit' | 'comment_post';
  table_name: string;
  record_id?: string;
  action_data: any;
  retry_count: number;
  is_processed: boolean;
}

export const useOfflineSync = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [offlineContent, setOfflineContent] = useState<OfflineContent[]>([]);
  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>([]);
  const [syncProgress, setSyncProgress] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [totalOfflineSize, setTotalOfflineSize] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    // Monitor online/offline status
    const handleOnline = () => {
      setIsOnline(true);
      toast({
        title: "Back Online",
        description: "Syncing your offline changes...",
      });
      syncPendingChanges();
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast({
        title: "You're Offline",
        description: "Your progress will be saved and synced when you're back online.",
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Load offline content and sync queue
    loadOfflineContent();
    loadSyncQueue();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadOfflineContent = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('offline_content')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        setOfflineContent(data as OfflineContent[]);
        const totalSize = data.reduce((sum, item) => sum + (item.size_bytes || 0), 0);
        setTotalOfflineSize(totalSize);
      }
    } catch (error) {
      console.error('Error loading offline content:', error);
    }
  };

  const loadSyncQueue = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('sync_queue')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_processed', false)
        .order('created_at', { ascending: true });

      if (error) throw error;

      if (data) {
        setSyncQueue(data as SyncQueueItem[]);
      }
    } catch (error) {
      console.error('Error loading sync queue:', error);
    }
  };

  const cacheContent = async (
    contentType: OfflineContent['content_type'],
    contentId: string,
    contentData: any,
    fileUrls: string[] = [],
    expirationHours: number = 168 // 7 days default
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Calculate content size (approximate)
      const contentSize = new Blob([JSON.stringify(contentData)]).size;
      
      // Check available storage
      if ('storage' in navigator && 'estimate' in navigator.storage) {
        const estimate = await navigator.storage.estimate();
        const available = (estimate.quota || 0) - (estimate.usage || 0);
        
        if (contentSize > available * 0.8) { // Don't use more than 80% of available space
          throw new Error('Not enough storage space');
        }
      }

      const cacheKey = `${contentType}_${contentId}_${user.id}`;
      const expiresAt = new Date(Date.now() + expirationHours * 60 * 60 * 1000).toISOString();

      const offlineContentData = {
        user_id: user.id,
        content_type: contentType,
        content_id: contentId,
        content_data: contentData,
        file_urls: fileUrls,
        cache_key: cacheKey,
        expires_at: expiresAt,
        size_bytes: contentSize,
        is_synced: true
      };

      const { data, error } = await supabase
        .from('offline_content')
        .upsert(offlineContentData, {
          onConflict: 'user_id,content_type,content_id'
        })
        .select()
        .single();

      if (error) throw error;

      // Cache files using Service Worker if available
      if ('serviceWorker' in navigator && fileUrls.length > 0) {
        try {
          const registration = await navigator.serviceWorker.ready;
          registration.active?.postMessage({
            type: 'CACHE_FILES',
            urls: fileUrls,
            cacheKey
          });
        } catch (swError) {
          console.warn('Service Worker caching failed:', swError);
        }
      }

      // Update local state
      setOfflineContent(prev => {
        const updated = prev.filter(item => 
          !(item.content_type === contentType && item.content_id === contentId)
        );
        return [...updated, data as OfflineContent];
      });

      setTotalOfflineSize(prev => prev + contentSize);

      toast({
        title: "Content Cached",
        description: `${contentType} saved for offline access.`,
      });

      return data;
    } catch (error) {
      console.error('Error caching content:', error);
      toast({
        title: "Caching Failed",
        description: error instanceof Error ? error.message : "Unable to cache content for offline access.",
        variant: "destructive",
      });
      return null;
    }
  };

  const getCachedContent = async (
    contentType: OfflineContent['content_type'],
    contentId: string
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const cached = offlineContent.find(item => 
        item.content_type === contentType && 
        item.content_id === contentId
      );

      if (cached) {
        // Update last accessed time
        await supabase
          .from('offline_content')
          .update({ last_accessed: new Date().toISOString() })
          .eq('id', cached.id);

        return cached.content_data;
      }

      return null;
    } catch (error) {
      console.error('Error getting cached content:', error);
      return null;
    }
  };

  const queueOfflineAction = async (
    actionType: SyncQueueItem['action_type'],
    tableName: string,
    actionData: any,
    recordId?: string
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const queueItem = {
        user_id: user.id,
        action_type: actionType,
        table_name: tableName,
        record_id: recordId,
        action_data: actionData,
        retry_count: 0,
        is_processed: false
      };

      const { data, error } = await supabase
        .from('sync_queue')
        .insert(queueItem)
        .select()
        .single();

      if (error) throw error;

      setSyncQueue(prev => [...prev, data as SyncQueueItem]);

      toast({
        title: "Action Queued",
        description: "Your action will be synced when you're back online.",
      });

      return data;
    } catch (error) {
      console.error('Error queueing offline action:', error);
      toast({
        title: "Queue Failed",
        description: "Unable to queue action for offline sync.",
        variant: "destructive",
      });
      return null;
    }
  };

  const syncPendingChanges = async () => {
    if (!isOnline || isSyncing || syncQueue.length === 0) return;

    setIsSyncing(true);
    setSyncProgress(0);

    try {
      const totalItems = syncQueue.length;
      let processed = 0;

      for (const item of syncQueue) {
        try {
          // Process sync item based on action type
          await processSyncItem(item);
          
          // Mark as processed
          await supabase
            .from('sync_queue')
            .update({ is_processed: true, processed_at: new Date().toISOString() })
            .eq('id', item.id);

          processed++;
          setSyncProgress((processed / totalItems) * 100);
        } catch (error) {
          console.error(`Error processing sync item ${item.id}:`, error);
          
          // Increment retry count
          await supabase
            .from('sync_queue')
            .update({ 
              retry_count: item.retry_count + 1,
              error_message: error instanceof Error ? error.message : 'Unknown error'
            })
            .eq('id', item.id);
        }
      }

      // Reload sync queue to remove processed items
      await loadSyncQueue();

      toast({
        title: "Sync Complete",
        description: `Successfully synced ${processed} of ${totalItems} actions.`,
      });
    } catch (error) {
      console.error('Error during sync:', error);
      toast({
        title: "Sync Failed",
        description: "Some actions could not be synced. They will be retried later.",
        variant: "destructive",
      });
    } finally {
      setIsSyncing(false);
      setSyncProgress(0);
    }
  };

  const processSyncItem = async (item: SyncQueueItem) => {
    switch (item.action_type) {
      case 'progress_update':
        // Update lesson progress
        await supabase
          .from('lesson_progress' as any)
          .upsert(item.action_data);
        break;
      
      case 'course_enroll':
        // Create enrollment
        await supabase
          .from('enrollments' as any)
          .insert(item.action_data);
        break;
      
      case 'lesson_complete':
        // Mark lesson as complete
        await supabase
          .from('lesson_progress' as any)
          .update(item.action_data)
          .eq('id', item.record_id);
        break;
      
      case 'quiz_submit':
        // Submit quiz answers
        await supabase
          .from('assessment_attempts' as any)
          .insert(item.action_data);
        break;
      
      case 'comment_post':
        // Post comment/discussion
        await supabase
          .from('discussions' as any)
          .insert(item.action_data);
        break;
    }
  };

  const clearOfflineContent = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase
        .from('offline_content')
        .delete()
        .eq('user_id', user.id);

      setOfflineContent([]);
      setTotalOfflineSize(0);

      // Clear Service Worker cache
      if ('serviceWorker' in navigator) {
        try {
          const registration = await navigator.serviceWorker.ready;
          registration.active?.postMessage({ type: 'CLEAR_CACHE' });
        } catch (error) {
          console.warn('Service Worker cache clear failed:', error);
        }
      }

      toast({
        title: "Cache Cleared",
        description: "All offline content has been removed.",
      });
    } catch (error) {
      console.error('Error clearing offline content:', error);
      toast({
        title: "Clear Failed",
        description: "Unable to clear offline content.",
        variant: "destructive",
      });
    }
  };

  const getOfflineStats = () => {
    return {
      totalItems: offlineContent.length,
      totalSizeBytes: totalOfflineSize,
      totalSizeMB: Math.round(totalOfflineSize / (1024 * 1024) * 100) / 100,
      pendingSyncItems: syncQueue.length,
      byType: offlineContent.reduce((acc, item) => {
        acc[item.content_type] = (acc[item.content_type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    };
  };

  return {
    isOnline,
    offlineContent,
    syncQueue,
    syncProgress,
    isSyncing,
    totalOfflineSize,
    cacheContent,
    getCachedContent,
    queueOfflineAction,
    syncPendingChanges,
    clearOfflineContent,
    getOfflineStats,
    loadOfflineContent,
    loadSyncQueue
  };
};