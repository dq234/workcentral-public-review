import { supabase } from '@/integrations/supabase/client';
import { TaskComment, ActivityFeedItem, Mention, Notification } from '../types';

// Task Comments API
export const collaborationApi = {
  // Comments
  async getTaskComments(taskId: string): Promise<TaskComment[]> {
    const { data, error } = await supabase
      .from('task_comments')
      .select('*')
      .eq('task_id', taskId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    
    // Get user profiles separately to avoid relation issues
    const userIds = [...new Set((data || []).map(comment => comment.user_id))];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, avatar_url, email')
      .in('id', userIds);

    return (data || []).map(comment => ({
      ...comment,
      user: profiles?.find(p => p.id === comment.user_id) ? {
        id: comment.user_id,
        email: profiles.find(p => p.id === comment.user_id)?.email || '',
        profile: {
          first_name: profiles.find(p => p.id === comment.user_id)?.first_name,
          last_name: profiles.find(p => p.id === comment.user_id)?.last_name,
          avatar_url: profiles.find(p => p.id === comment.user_id)?.avatar_url
        }
      } : undefined
    }));
  },

  async createTaskComment(taskId: string, content: string, workspaceId: string): Promise<TaskComment> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('task_comments')
      .insert({
        task_id: taskId,
        user_id: user.user.id,
        workspace_id: workspaceId,
        content
      })
      .select('*')
      .single();

    if (error) throw error;

    // Get user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, avatar_url, email')
      .eq('id', user.user.id)
      .single();

    return {
      ...data,
      user: profile ? {
        id: user.user.id,
        email: profile.email || '',
        profile: {
          first_name: profile.first_name,
          last_name: profile.last_name,
          avatar_url: profile.avatar_url
        }
      } : undefined
    };
  },

  // Activity Feed
  async getActivityFeed(workspaceId: string, limit = 50): Promise<ActivityFeedItem[]> {
    const { data, error } = await supabase
      .from('activity_feed')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    
    // Get user profiles separately
    const userIds = [...new Set((data || []).map(item => item.user_id))];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, avatar_url, email')
      .in('id', userIds);

    return (data || []).map(item => ({
      ...item,
      action_type: item.action_type as ActivityFeedItem['action_type'],
      resource_type: item.resource_type as ActivityFeedItem['resource_type'],
      metadata: (item.metadata as any) || {},
      user: profiles?.find(p => p.id === item.user_id) ? {
        id: item.user_id,
        email: profiles.find(p => p.id === item.user_id)?.email || '',
        profile: {
          first_name: profiles.find(p => p.id === item.user_id)?.first_name,
          last_name: profiles.find(p => p.id === item.user_id)?.last_name,
          avatar_url: profiles.find(p => p.id === item.user_id)?.avatar_url
        }
      } : undefined
    }));
  },

  // Notifications
  async getNotifications(limit = 20): Promise<Notification[]> {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('is_read', false)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return (data || []).map(item => ({
      ...item,
      type: item.type as Notification['type']
    }));
  },

  async markNotificationAsRead(notificationId: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);

    if (error) throw error;
  },

  // Mentions
  async getMentions(limit = 20): Promise<Mention[]> {
    const { data, error } = await supabase
      .from('mentions')
      .select('*')
      .eq('is_read', false)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    
    // Get user profiles separately
    const userIds = [...new Set((data || []).map(item => item.user_id))];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, avatar_url, email')
      .in('id', userIds);

    return (data || []).map(item => ({
      ...item,
      resource_type: item.resource_type as Mention['resource_type'],
      user: profiles?.find(p => p.id === item.user_id) ? {
        id: item.user_id,
        email: profiles.find(p => p.id === item.user_id)?.email || '',
        profile: {
          first_name: profiles.find(p => p.id === item.user_id)?.first_name,
          last_name: profiles.find(p => p.id === item.user_id)?.last_name,
          avatar_url: profiles.find(p => p.id === item.user_id)?.avatar_url
        }
      } : undefined
    }));
  }
};