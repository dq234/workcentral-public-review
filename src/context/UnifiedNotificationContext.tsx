import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  category?: string;
  data?: Record<string, any>;
}

interface NotificationContextType {
  notifications: Notification[];
  loading: boolean;
  error: Error | null;
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  refetch: () => void;
}

const UnifiedNotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(UnifiedNotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a UnifiedNotificationProvider');
  }
  return context;
};

interface NotificationProviderProps {
  children: ReactNode;
}

export const UnifiedNotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { user } = useAuth();

  // Fetch notifications from database
  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const { data, error: fetchError } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (fetchError) throw fetchError;

      const formattedNotifications: Notification[] = (data || []).map(notif => ({
        id: notif.id,
        type: (notif.type as 'info' | 'success' | 'warning' | 'error') || 'info',
        title: notif.title,
        message: notif.message,
        timestamp: new Date(notif.created_at),
        read: notif.read || false,
        category: notif.category,
        data: (notif.data as Record<string, any>) || {}
      }));

      setNotifications(formattedNotifications);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch notifications'));
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Real-time subscription for notifications
  useEffect(() => {
    if (!user) return;

    fetchNotifications();

    const subscription = supabase
      .channel('user_notifications')
      .on('postgres_changes', 
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          const newNotification: Notification = {
            id: payload.new.id,
            type: (payload.new.type as 'info' | 'success' | 'warning' | 'error') || 'info',
            title: payload.new.title,
            message: payload.new.message,
            timestamp: new Date(payload.new.created_at),
            read: payload.new.read || false,
            category: payload.new.category,
            data: payload.new.data
          };
          
          setNotifications(prev => [newNotification, ...prev]);
          
          // Show toast for new notifications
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
      .on('postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          setNotifications(prev => prev.map(notif => 
            notif.id === payload.new.id 
              ? { ...notif, read: payload.new.read || false }
              : notif
          ));
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [user, fetchNotifications]);

  // Add notification (creates in database and shows locally)
  const addNotification = useCallback(async (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    if (!user) {
      // Fallback to local-only notification for non-authenticated users
      const localNotification: Notification = {
        ...notification,
        id: `local_${Date.now()}_${Math.random()}`,
        timestamp: new Date(),
        read: false
      };
      
      setNotifications(prev => [localNotification, ...prev]);
      
      // Show toast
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
      return;
    }

    try {
      const { error: insertError } = await supabase
        .from('notifications')
        .insert({
          user_id: user.id,
          type: notification.type,
          title: notification.title,
          message: notification.message,
          category: notification.category || 'general',
          data: notification.data || {},
          read: false
        });

      if (insertError) throw insertError;
      
      // The real-time subscription will handle adding it to the local state
    } catch (err) {
      console.error('Error creating notification:', err);
      // Fallback to local notification if database fails
      const localNotification: Notification = {
        ...notification,
        id: `local_${Date.now()}_${Math.random()}`,
        timestamp: new Date(),
        read: false
      };
      
      setNotifications(prev => [localNotification, ...prev]);
      
      // Show toast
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
    }
  }, [user]);

  // Mark notification as read
  const markAsRead = useCallback(async (id: string) => {
    if (id.startsWith('local_')) {
      // Handle local-only notifications
      setNotifications(prev => prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      ));
      return;
    }

    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', id);

      if (error) throw error;
      
      // Update local state
      setNotifications(prev => prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      ));
    } catch (err) {
      console.error('Error marking notification as read:', err);
      setError(err instanceof Error ? err : new Error('Failed to mark notification as read'));
    }
  }, []);

  // Mark all notifications as read
  const markAllAsRead = useCallback(async () => {
    if (!user) {
      // Handle local-only notifications
      setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
      return;
    }

    try {
      const unreadIds = notifications.filter(n => !n.read && !n.id.startsWith('local_')).map(n => n.id);
      
      if (unreadIds.length === 0) {
        // Handle only local notifications
        setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
        return;
      }

      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .in('id', unreadIds);

      if (error) throw error;
      
      // Update local state
      setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      setError(err instanceof Error ? err : new Error('Failed to mark all notifications as read'));
    }
  }, [notifications, user]);

  // Clear all notifications (local only)
  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const value = {
    notifications,
    loading,
    error,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
    refetch: fetchNotifications
  };

  return (
    <UnifiedNotificationContext.Provider value={value}>
      {children}
    </UnifiedNotificationContext.Provider>
  );
};