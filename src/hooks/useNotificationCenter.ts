
import { useState, useCallback } from 'react';
import { useNotifications } from '@/context/NotificationContext';

interface SystemEvent {
  id: string;
  type: string;
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  read: boolean;
}

export const useNotificationCenter = () => {
  const { notifications, addNotification, markAsRead, clearAll } = useNotifications();
  const [systemEvents, setSystemEvents] = useState<SystemEvent[]>([
    {
      id: '1',
      type: 'system_update',
      title: 'System Maintenance',
      message: 'Scheduled maintenance window tonight from 2-4 AM',
      severity: 'medium',
      timestamp: new Date(),
      read: false
    },
    {
      id: '2',
      type: 'security_alert',
      title: 'Security Alert',
      message: 'Multiple failed login attempts detected',
      severity: 'high',
      timestamp: new Date(Date.now() - 3600000), // 1 hour ago
      read: false
    }
  ]);

  const markSystemEventAsRead = useCallback((eventId: string) => {
    setSystemEvents(prev => prev.map(event => 
      event.id === eventId ? { ...event, read: true } : event
    ));
  }, []);

  const markAllAsRead = useCallback(() => {
    clearAll();
    setSystemEvents(prev => prev.map(event => ({ ...event, read: true })));
  }, [clearAll]);

  const unreadCount = notifications.filter(n => !n.read).length + 
                     systemEvents.filter(e => !e.read).length;

  return {
    notifications,
    systemEvents,
    unreadCount,
    isLoading: false,
    markAsRead,
    markSystemEventAsRead,
    markAllAsRead
  };
};
