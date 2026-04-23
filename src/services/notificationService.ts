
import { supabase } from '@/integrations/supabase/client';
import { Notification } from '@/pages/app/tools/crm/types';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

export const notificationService = {
  async createNotification(
    userId: string,
    title: string,
    message: string,
    type: 'info' | 'success' | 'warning' | 'error' = 'info',
    category: string = 'general',
    data?: any
  ): Promise<Notification> {
    const { data: result, error } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        title,
        message,
        type,
        category,
        data: data || {},
        read: false,
      })
      .select()
      .single();

    if (error) throw error;
    return result as Notification;
  },

  async fetchNotifications(userId: string): Promise<Notification[]> {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return (data || []).map(notification => ({
      ...notification,
      type: notification.type as 'info' | 'success' | 'warning' | 'error'
    }));
  },

  async markAsRead(notificationId: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', notificationId);

    if (error) throw error;
  },

  async markAllAsRead(userId: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', userId)
      .eq('read', false);

    if (error) throw error;
  },

  async deleteNotification(notificationId: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId);

    if (error) throw error;
  }
};
