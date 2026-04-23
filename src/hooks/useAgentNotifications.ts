
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AgentNotification {
  id: string;
  sessionId: string;
  type: 'high_quality_lead' | 'escalation_requested' | 'long_session' | 'file_uploaded';
  message: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  metadata: any;
  createdAt: string;
  read: boolean;
}

export const useAgentNotifications = () => {
  const [notifications, setNotifications] = useState<AgentNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Load existing notifications on mount
  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      // Use type assertion since the table is new and not in generated types yet
      const { data, error } = await (supabase as any)
        .from('agent_notifications')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading notifications:', error);
        return;
      }

      const formattedNotifications: AgentNotification[] = (data || []).map((notification: any) => ({
        id: notification.id,
        sessionId: notification.session_id,
        type: notification.type as AgentNotification['type'],
        message: notification.message,
        priority: notification.priority as AgentNotification['priority'],
        metadata: notification.metadata,
        createdAt: notification.created_at,
        read: notification.read
      }));

      setNotifications(formattedNotifications);
      setUnreadCount(formattedNotifications.filter(n => !n.read).length);
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  // Monitor chat sessions for notification triggers
  useEffect(() => {
    const channel = supabase
      .channel('agent-notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'analytics_events',
          filter: 'event_type=in.(ai_chat_response,human_escalation,file_upload)'
        },
        async (payload) => {
          const event = payload.new;
          await processEventForNotifications(event);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'chat_sessions',
          filter: 'needs_human_agent=eq.true'
        },
        async (payload) => {
          const session = payload.new;
          await createEscalationNotification(session);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'agent_notifications'
        },
        (payload) => {
          const newNotification = payload.new;
          const notification: AgentNotification = {
            id: newNotification.id,
            sessionId: newNotification.session_id,
            type: newNotification.type,
            message: newNotification.message,
            priority: newNotification.priority,
            metadata: newNotification.metadata,
            createdAt: newNotification.created_at,
            read: newNotification.read
          };

          setNotifications(prev => [notification, ...prev]);
          setUnreadCount(prev => prev + 1);

          // Show toast notification using correct sonner API
          const getToastFunction = (priority: string) => {
            switch (priority) {
              case 'urgent':
              case 'high':
                return toast.error;
              case 'medium':
                return toast.warning;
              case 'low':
              default:
                return toast.info;
            }
          };

          getToastFunction(notification.priority)(notification.message, {
            description: `Session: ${notification.sessionId.slice(0, 8)}...`,
            action: {
              label: 'View Chat',
              onClick: () => handleNotificationClick(notification)
            }
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const processEventForNotifications = async (event: any) => {
    const { event_type, session_id, event_data } = event;

    switch (event_type) {
      case 'ai_chat_response':
        if (event_data.leadQuality === 'high') {
          await createNotification({
            sessionId: session_id,
            type: 'high_quality_lead',
            message: 'High-quality lead detected in chat session',
            priority: 'high',
            metadata: event_data
          });
        }
        break;

      case 'human_escalation':
        await createNotification({
          sessionId: session_id,
          type: 'escalation_requested',
          message: 'Customer requested human agent assistance',
          priority: 'urgent',
          metadata: event_data
        });
        break;

      case 'file_upload':
        await createNotification({
          sessionId: session_id,
          type: 'file_uploaded',
          message: 'Customer uploaded documents in chat',
          priority: 'medium',
          metadata: event_data
        });
        break;
    }
  };

  const createEscalationNotification = async (session: any) => {
    await createNotification({
      sessionId: session.id,
      type: 'escalation_requested',
      message: 'Chat session requires human agent intervention',
      priority: 'urgent',
      metadata: { reason: session.human_agent_notes }
    });
  };

  const createNotification = async (notificationData: Omit<AgentNotification, 'id' | 'createdAt' | 'read'>) => {
    try {
      // Use type assertion since the table is new and not in generated types yet
      const { error } = await (supabase as any)
        .from('agent_notifications')
        .insert({
          session_id: notificationData.sessionId,
          type: notificationData.type,
          message: notificationData.message,
          priority: notificationData.priority,
          metadata: notificationData.metadata,
          read: false
        });

      if (error) throw error;

    } catch (error) {
      console.error('Error creating agent notification:', error);
    }
  };

  const handleNotificationClick = (notification: AgentNotification) => {
    // This would typically open the chat session for the agent
    console.log('Opening chat session:', notification.sessionId);
    markAsRead(notification.id);
  };

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      // Use type assertion since the table is new and not in generated types yet
      const { error } = await (supabase as any)
        .from('agent_notifications')
        .update({ read: true })
        .eq('id', notificationId);

      if (error) throw error;

      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));

    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      const unreadIds = notifications.filter(n => !n.read).map(n => n.id);
      
      if (unreadIds.length === 0) return;

      // Use type assertion since the table is new and not in generated types yet
      const { error } = await (supabase as any)
        .from('agent_notifications')
        .update({ read: true })
        .in('id', unreadIds);

      if (error) throw error;

      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);

    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  }, [notifications]);

  const dismissNotification = useCallback(async (notificationId: string) => {
    try {
      // Use type assertion since the table is new and not in generated types yet
      const { error } = await (supabase as any)
        .from('agent_notifications')
        .delete()
        .eq('id', notificationId);

      if (error) throw error;

      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      setUnreadCount(prev => {
        const notification = notifications.find(n => n.id === notificationId);
        return notification && !notification.read ? prev - 1 : prev;
      });

    } catch (error) {
      console.error('Error dismissing notification:', error);
    }
  }, [notifications]);

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    dismissNotification,
    handleNotificationClick
  };
};
