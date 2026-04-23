import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { collaborationApi } from '../api/collaborationApi';
import { TaskComment, ActivityFeedItem, Notification, Mention } from '../types';
import { toast } from 'sonner';

// Task Comments Hook
export const useTaskComments = (taskId: string) => {
  const queryClient = useQueryClient();

  const { data: comments = [], isLoading, error } = useQuery({
    queryKey: ['task-comments', taskId],
    queryFn: () => collaborationApi.getTaskComments(taskId),
    enabled: !!taskId,
  });

  const addCommentMutation = useMutation({
    mutationFn: ({ content, workspaceId }: { content: string; workspaceId: string }) =>
      collaborationApi.createTaskComment(taskId, content, workspaceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-comments', taskId] });
      toast.success('Comment added successfully');
    },
    onError: () => {
      toast.error('Failed to add comment');
    }
  });

  // Real-time subscription for comments
  useEffect(() => {
    if (!taskId) return;

    const channel = supabase
      .channel(`task_comments_${taskId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'task_comments',
          filter: `task_id=eq.${taskId}`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['task-comments', taskId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [taskId, queryClient]);

  return {
    comments,
    isLoading,
    error,
    addComment: addCommentMutation.mutate,
    isAddingComment: addCommentMutation.isPending
  };
};

// Activity Feed Hook
export const useActivityFeed = (workspaceId: string) => {
  const queryClient = useQueryClient();

  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['activity-feed', workspaceId],
    queryFn: () => collaborationApi.getActivityFeed(workspaceId),
    enabled: !!workspaceId,
  });

  // Real-time subscription for activity feed
  useEffect(() => {
    if (!workspaceId) return;

    const channel = supabase
      .channel(`activity_feed_${workspaceId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'activity_feed',
          filter: `workspace_id=eq.${workspaceId}`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['activity-feed', workspaceId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [workspaceId, queryClient]);

  return {
    activities,
    isLoading
  };
};

// Notifications Hook
export const useNotifications = () => {
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => collaborationApi.getNotifications(),
  });

  const markAsReadMutation = useMutation({
    mutationFn: (notificationId: string) => collaborationApi.markNotificationAsRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });

  // Real-time subscription for notifications
  useEffect(() => {
    const channel = supabase
      .channel('user_notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications'
        },
        (payload) => {
          queryClient.invalidateQueries({ queryKey: ['notifications'] });
          
          // Show toast notification
          const notification = payload.new as Notification;
          toast.info(notification.title, {
            description: notification.message,
            duration: 5000
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  return {
    notifications,
    isLoading,
    markAsRead: markAsReadMutation.mutate,
    unreadCount: notifications.filter(n => !n.is_read).length
  };
};

// Mentions Hook
export const useMentions = () => {
  const { data: mentions = [], isLoading } = useQuery({
    queryKey: ['mentions'],
    queryFn: () => collaborationApi.getMentions(),
  });

  return {
    mentions,
    isLoading,
    unreadCount: mentions.filter(m => !m.is_read).length
  };
};