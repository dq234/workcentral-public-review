import { useEffect, useCallback, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface RecruitmentNotification {
  id: string;
  type: 'application_created' | 'application_status_changed' | 'job_created' | 'interview_scheduled';
  title: string;
  message: string;
  application_id?: string;
  job_id?: string;
  candidate_id?: string;
  client_id?: string;
  read: boolean;
  created_at: string;
  metadata?: Record<string, any>;
}

export const useRecruitmentNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<RecruitmentNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    if (!user?.id) return;

    try {
      // Use type assertion to work around type issues
      const { data, error } = await (supabase as any)
        .from('recruitment_notifications')
        .select('*')
        .or(`candidate_id.eq.${user.id},client_id.eq.${user.id}`)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      const typedData: RecruitmentNotification[] = (data || []).map((item: any) => ({
        id: item.id,
        type: item.type,
        title: item.title,
        message: item.message,
        application_id: item.application_id,
        job_id: item.job_id,
        candidate_id: item.candidate_id,
        client_id: item.client_id,
        read: item.read,
        created_at: item.created_at,
        metadata: item.metadata
      }));

      setNotifications(typedData);
      setUnreadCount(typedData.filter(n => !n.read).length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      const { error } = await (supabase as any)
        .from('recruitment_notifications')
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
    if (!user?.id) return;

    try {
      const { error } = await (supabase as any)
        .from('recruitment_notifications')
        .update({ read: true })
        .or(`candidate_id.eq.${user.id},client_id.eq.${user.id}`)
        .eq('read', false);

      if (error) throw error;

      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  }, [user?.id]);

  const handleRealtimeNotification = useCallback((payload: any) => {
    const { eventType, new: newRecord } = payload;
    
    if (eventType === 'INSERT' && newRecord) {
      // Check if this notification is for the current user
      const isForCurrentUser = 
        newRecord.candidate_id === user?.id || 
        newRecord.client_id === user?.id;
      
      if (isForCurrentUser) {
        const notification: RecruitmentNotification = {
          id: newRecord.id,
          type: newRecord.type,
          title: newRecord.title,
          message: newRecord.message,
          application_id: newRecord.application_id,
          job_id: newRecord.job_id,
          candidate_id: newRecord.candidate_id,
          client_id: newRecord.client_id,
          read: false,
          created_at: newRecord.created_at,
          metadata: newRecord.metadata
        };

        setNotifications(prev => [notification, ...prev]);
        setUnreadCount(prev => prev + 1);

        // Show toast notification
        toast.info(notification.title, {
          description: notification.message,
          action: {
            label: 'View',
            onClick: () => markAsRead(notification.id)
          }
        });
      }
    }
  }, [user?.id, markAsRead]);

  const handleApplicationStatusChange = useCallback((payload: any) => {
    const { eventType, new: newRecord, old: oldRecord } = payload;
    
    if (eventType === 'UPDATE' && newRecord && oldRecord) {
      // Check if status changed
      if (newRecord.status !== oldRecord.status) {
        const statusMessages = {
          'pending': 'Your application is being reviewed',
          'screening': 'Your application passed initial screening',
          'interviewing': 'You have been invited for an interview',
          'offered': 'Congratulations! You have received a job offer',
          'hired': 'Welcome aboard! You have been hired',
          'rejected': 'Thank you for your application. We will keep your profile for future opportunities'
        };

        const message = statusMessages[newRecord.status as keyof typeof statusMessages] || 
          `Your application status has been updated to ${newRecord.status}`;

        console.log('Application status changed:', {
          applicationId: newRecord.id,
          oldStatus: oldRecord.status,
          newStatus: newRecord.status,
          candidateId: newRecord.candidate_id,
          message
        });
      }
    }
  }, []);

  const handleNewApplication = useCallback((payload: any) => {
    const { eventType, new: newRecord } = payload;
    
    if (eventType === 'INSERT' && newRecord) {
      console.log('New application received:', {
        applicationId: newRecord.id,
        jobId: newRecord.job_id,
        candidateId: newRecord.candidate_id
      });
    }
  }, []);

  useEffect(() => {
    if (!user?.id) return;

    fetchNotifications();

    // Set up real-time subscriptions
    const notificationsChannel = supabase
      .channel('recruitment_notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'recruitment_notifications'
        },
        handleRealtimeNotification
      )
      .subscribe();

    const applicationsChannel = supabase
      .channel('applications_status_changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'applications'
        },
        handleApplicationStatusChange
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'applications'
        },
        handleNewApplication
      )
      .subscribe();

    return () => {
      supabase.removeChannel(notificationsChannel);
      supabase.removeChannel(applicationsChannel);
    };
  }, [
    user?.id,
    fetchNotifications,
    handleRealtimeNotification,
    handleApplicationStatusChange,
    handleNewApplication
  ]);

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    refreshNotifications: fetchNotifications
  };
};