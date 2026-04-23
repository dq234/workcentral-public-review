/**
 * Hook for user notifications
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { useEffect } from 'react';

export interface UserNotification {
  id: string;
  user_id: string;
  category: 'billing' | 'coworking' | 'community' | 'events' | 'system';
  title: string;
  body: string;
  cta_url: string | null;
  severity: 'info' | 'success' | 'warning' | 'critical';
  is_read: boolean;
  metadata: Record<string, any>;
  created_at: string;
}

export function useNotifications(category?: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch notifications
  const notificationsQuery = useQuery({
    queryKey: ['user-notifications', user?.id, category],
    queryFn: async () => {
      if (!user?.id) return [];

      let query = supabase
        .from('user_notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (category) {
        query = query.eq('category', category);
      }

      const { data, error } = await query;

      if (error) throw error;
      return (data || []) as UserNotification[];
    },
    enabled: !!user?.id
  });

  // Get unread count
  const unreadCountQuery = useQuery({
    queryKey: ['user-notifications-unread-count', user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;

      const { count, error } = await supabase
        .from('user_notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_read', false);

      if (error) throw error;
      return count || 0;
    },
    enabled: !!user?.id
  });

  // Mark single notification as read
  // Enhancement 4: Defense-in-depth - add user_id filter even though RLS covers it
  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      if (!user?.id) throw new Error('Not authenticated');
      
      const { error } = await supabase
        .from('user_notifications')
        .update({ is_read: true })
        .eq('id', notificationId)
        .eq('user_id', user.id); // Enhancement 4: Extra safety

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['user-notifications-unread-count'] });
    }
  });

  // Mark all as read
  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) return;

      const { error } = await supabase
        .from('user_notifications')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('is_read', false);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['user-notifications-unread-count'] });
      toast.success('All notifications marked as read');
    }
  });

  // Subscribe to realtime notifications (optional)
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel('user-notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'user_notifications',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          // Invalidate queries to refresh
          queryClient.invalidateQueries({ queryKey: ['user-notifications'] });
          queryClient.invalidateQueries({ queryKey: ['user-notifications-unread-count'] });
          
          // Show toast for new notification
          const notification = payload.new as UserNotification;
          if (notification.severity === 'critical') {
            toast.error(notification.title, { description: notification.body });
          } else if (notification.severity === 'warning') {
            toast.warning(notification.title, { description: notification.body });
          } else if (notification.severity === 'success') {
            toast.success(notification.title, { description: notification.body });
          } else {
            toast.info(notification.title, { description: notification.body });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, queryClient]);

  // Grouped by category
  const groupedNotifications = (notificationsQuery.data || []).reduce((acc, notification) => {
    const cat = notification.category;
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(notification);
    return acc;
  }, {} as Record<string, UserNotification[]>);

  return {
    notifications: notificationsQuery.data || [],
    groupedNotifications,
    unreadCount: unreadCountQuery.data || 0,
    isLoading: notificationsQuery.isLoading,
    
    // Actions
    markAsRead: markAsReadMutation.mutateAsync,
    markAllAsRead: markAllAsReadMutation.mutateAsync,
    isMarkingRead: markAsReadMutation.isPending,
    isMarkingAllRead: markAllAsReadMutation.isPending,

    // Refetch
    refetch: () => {
      notificationsQuery.refetch();
      unreadCountQuery.refetch();
    }
  };
}
