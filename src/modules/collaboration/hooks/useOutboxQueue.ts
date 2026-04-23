import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface QueuedItem {
  id: string;
  type: 'message' | 'file';
  status: 'pending' | 'sending' | 'failed';
  retryCount: number;
  maxRetries: number;
  createdAt: number;
  data: Record<string, unknown>;
}

const STORAGE_KEY = 'collab_outbox_queue';
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 5000;

export function useOutboxQueue(workspaceId: string | undefined) {
  const { toast } = useToast();
  const [queue, setQueue] = useState<QueuedItem[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const syncIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load queue from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as QueuedItem[];
        // Filter to only items for current workspace
        const filtered = workspaceId 
          ? parsed.filter(item => item.data.workspace_id === workspaceId)
          : parsed;
        setQueue(filtered);
      }
    } catch (e) {
      console.error('Failed to load outbox queue:', e);
    }
  }, [workspaceId]);

  // Save queue to localStorage
  const persistQueue = useCallback((items: QueuedItem[]) => {
    try {
      // Merge with existing items from other workspaces
      const stored = localStorage.getItem(STORAGE_KEY);
      const existing = stored ? JSON.parse(stored) as QueuedItem[] : [];
      const otherWorkspaceItems = existing.filter(
        item => item.data.workspace_id !== workspaceId
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...otherWorkspaceItems, ...items]));
    } catch (e) {
      console.error('Failed to persist outbox queue:', e);
    }
  }, [workspaceId]);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast({ title: 'Back online', description: 'Syncing pending items...' });
    };
    const handleOffline = () => {
      setIsOnline(false);
      toast({ title: 'You\'re offline', description: 'Messages will be sent when you reconnect.', variant: 'destructive' });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [toast]);

  // Process queue when online
  const processQueue = useCallback(async () => {
    if (!isOnline || isSyncing || queue.length === 0) return;

    setIsSyncing(true);
    const updatedQueue = [...queue];
    let hasChanges = false;

    for (let i = 0; i < updatedQueue.length; i++) {
      const item = updatedQueue[i];
      if (item.status === 'failed' && item.retryCount >= item.maxRetries) continue;

      try {
        item.status = 'sending';
        setQueue([...updatedQueue]);

        if (item.type === 'message') {
          const { channel_id, content, parent_message_id, workspace_id, sender_id } = item.data as Record<string, string>;
          
          const { error } = await supabase
            .from('collaboration_messages')
            .insert({
              workspace_id,
              channel_id,
              parent_message_id: parent_message_id || null,
              sender_id,
              content,
              message_type: 'text',
            });

          if (error) throw error;
        } else if (item.type === 'file') {
          // File upload handling would go here
          // For now, we just mark it as needing manual retry
          throw new Error('File upload retry not implemented');
        }

        // Success - remove from queue
        updatedQueue.splice(i, 1);
        i--;
        hasChanges = true;

      } catch (error) {
        console.error('Failed to sync item:', error);
        item.status = 'failed';
        item.retryCount++;
        hasChanges = true;
      }
    }

    if (hasChanges) {
      setQueue(updatedQueue);
      persistQueue(updatedQueue);
    }

    setIsSyncing(false);
  }, [isOnline, isSyncing, queue, persistQueue]);

  // Auto-sync when online
  useEffect(() => {
    if (isOnline && queue.length > 0) {
      processQueue();
    }
  }, [isOnline, queue.length, processQueue]);

  // Periodic retry
  useEffect(() => {
    if (syncIntervalRef.current) {
      clearInterval(syncIntervalRef.current);
    }

    syncIntervalRef.current = setInterval(() => {
      if (isOnline && queue.some(item => item.status === 'failed' && item.retryCount < item.maxRetries)) {
        processQueue();
      }
    }, RETRY_DELAY_MS);

    return () => {
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
    };
  }, [isOnline, queue, processQueue]);

  // Add message to queue
  const queueMessage = useCallback((data: {
    channel_id: string;
    content: string;
    parent_message_id?: string;
    workspace_id: string;
    sender_id: string;
  }): string => {
    const id = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const item: QueuedItem = {
      id,
      type: 'message',
      status: 'pending',
      retryCount: 0,
      maxRetries: MAX_RETRIES,
      createdAt: Date.now(),
      data,
    };

    setQueue(prev => {
      const updated = [...prev, item];
      persistQueue(updated);
      return updated;
    });

    // Try to send immediately if online
    if (isOnline) {
      setTimeout(processQueue, 100);
    }

    return id;
  }, [isOnline, persistQueue, processQueue]);

  // Add file to queue
  const queueFile = useCallback((data: {
    file: File;
    folder_id?: string;
    workspace_id: string;
    created_by: string;
  }): string => {
    const id = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const item: QueuedItem = {
      id,
      type: 'file',
      status: 'pending',
      retryCount: 0,
      maxRetries: MAX_RETRIES,
      createdAt: Date.now(),
      data: {
        ...data,
        fileName: data.file.name,
        fileSize: data.file.size,
        fileType: data.file.type,
      },
    };

    setQueue(prev => {
      const updated = [...prev, item];
      persistQueue(updated);
      return updated;
    });

    return id;
  }, [persistQueue]);

  // Retry a specific item
  const retryItem = useCallback((itemId: string) => {
    setQueue(prev => {
      const updated = prev.map(item => 
        item.id === itemId 
          ? { ...item, status: 'pending' as const, retryCount: 0 }
          : item
      );
      persistQueue(updated);
      return updated;
    });
    setTimeout(processQueue, 100);
  }, [persistQueue, processQueue]);

  // Remove item from queue
  const removeItem = useCallback((itemId: string) => {
    setQueue(prev => {
      const updated = prev.filter(item => item.id !== itemId);
      persistQueue(updated);
      return updated;
    });
  }, [persistQueue]);

  // Get pending count
  const pendingCount = queue.filter(item => item.status !== 'failed' || item.retryCount < item.maxRetries).length;
  const failedCount = queue.filter(item => item.status === 'failed' && item.retryCount >= item.maxRetries).length;

  return {
    queue,
    isOnline,
    isSyncing,
    pendingCount,
    failedCount,
    queueMessage,
    queueFile,
    retryItem,
    removeItem,
    processQueue,
  };
}
