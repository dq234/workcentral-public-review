import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { toast } from 'sonner';
import { notificationService } from '@/services/notificationService';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

interface DatabaseNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  category: string;
  data: any;
  read: boolean;
  expires_at?: string;
  created_at: string;
  workspace_id?: string;
}

interface InMemoryNotification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

interface UnifiedNotificationContextType {
  // Database notifications
  dbNotifications: DatabaseNotification[];
  // In-memory notifications
  memoryNotifications: InMemoryNotification[];
  // Combined for compatibility
  notifications: InMemoryNotification[];
  addNotification: (notification: Omit<InMemoryNotification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  unreadCount: number;
  refreshDbNotifications: () => void;
}

const UnifiedNotificationContext = createContext<UnifiedNotificationContextType | undefined>(undefined);

export const useUnifiedNotifications = () => {
  const context = useContext(UnifiedNotificationContext);
  if (!context) {
    throw new Error('useUnifiedNotifications must be used within a UnifiedNotificationProvider');
  }
  return context;
};

// Legacy compatibility
export const useNotifications = useUnifiedNotifications;

interface UnifiedNotificationProviderProps {
  children: ReactNode;
}

export const UnifiedNotificationProvider: React.FC<UnifiedNotificationProviderProps> = ({ children }) => {
  const [dbNotifications, setDbNotifications] = useState<DatabaseNotification[]>([]);
  const [memoryNotifications, setMemoryNotifications] = useState<InMemoryNotification[]>([]);
  const { user } = useAuth();

  // Fetch database notifications
  const fetchDbNotifications = useCallback(async () => {
    if (!user) return;
    
    try {
      const notifications = await notificationService.fetchNotifications(user.id);
      setDbNotifications(notifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  }, [user]);

  // Load notifications on mount
  useEffect(() => {
    fetchDbNotifications();
  }, [fetchDbNotifications]);

  // Subscribe to real-time database notifications
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('unified_notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          const newNotification = payload.new as DatabaseNotification;
          setDbNotifications(prev => [newNotification, ...prev]);
          
          // Also show as toast
          switch (newNotification.type) {
            case 'success':
              toast.success(newNotification.title, { description: newNotification.message });
              break;
            case 'error':
              toast.error(newNotification.title, { description: newNotification.message });
              break;
            case 'warning':
              toast.warning(newNotification.title, { description: newNotification.message });
              break;
            default:
              toast.info(newNotification.title, { description: newNotification.message });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const addNotification = useCallback((notification: Omit<InMemoryNotification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: InMemoryNotification = {
      ...notification,
      id: `notif_${Date.now()}_${Math.random()}`,
      timestamp: new Date(),
      read: false
    };

    setMemoryNotifications(prev => [newNotification, ...prev]);

    // Show toast notification
    switch (notification.type) {
      case 'success':
        toast.success(notification.title, { description: notification.message });
        break;
      case 'error':
        toast.error(notification.title, { description: notification.message });
        break;
      case 'warning':
        toast.warning(notification.title, { description: notification.message });
        break;
      default:
        toast.info(notification.title, { description: notification.message });
    }
  }, []);

  const markAsRead = useCallback(async (id: string) => {
    // Check if it's a database notification
    const dbNotif = dbNotifications.find(n => n.id === id);
    if (dbNotif && user) {
      try {
        await notificationService.markAsRead(id);
        setDbNotifications(prev => prev.map(notif => 
          notif.id === id ? { ...notif, read: true } : notif
        ));
      } catch (error) {
        console.error('Error marking notification as read:', error);
      }
    } else {
      // Memory notification
      setMemoryNotifications(prev => prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      ));
    }
  }, [dbNotifications, user]);

  const markAllAsRead = useCallback(async () => {
    if (user) {
      try {
        await notificationService.markAllAsRead(user.id);
        setDbNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
      } catch (error) {
        console.error('Error marking all notifications as read:', error);
      }
    }
    setMemoryNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
  }, [user]);

  const clearAll = useCallback(() => {
    setMemoryNotifications([]);
  }, []);

  // Convert db notifications to memory notification format for compatibility
  const convertedDbNotifications: InMemoryNotification[] = dbNotifications.map(notif => ({
    id: notif.id,
    type: notif.type,
    title: notif.title,
    message: notif.message,
    timestamp: new Date(notif.created_at),
    read: notif.read
  }));

  // Combine notifications
  const allNotifications = [...convertedDbNotifications, ...memoryNotifications];
  const unreadCount = allNotifications.filter(n => !n.read).length;

  const value = {
    dbNotifications,
    memoryNotifications,
    notifications: allNotifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
    unreadCount,
    refreshDbNotifications: fetchDbNotifications
  };

  return (
    <UnifiedNotificationContext.Provider value={value}>
      {children}
    </UnifiedNotificationContext.Provider>
  );
};