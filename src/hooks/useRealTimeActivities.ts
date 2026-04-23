
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface RealTimeActivity {
  id: string;
  user_id: string;
  activity_type: string;
  description: string;
  metadata?: any;
  created_at: string;
}

export const useRealTimeActivities = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState<RealTimeActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch recent activities
  const fetchActivities = useCallback(async () => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('real_time_activities')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setActivities(data || []);
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  // Log a new activity
  const logActivity = useCallback(async (
    activityType: string,
    description: string,
    metadata?: any
  ) => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase.rpc('log_activity', {
        p_user_id: user.id,
        p_activity_type: activityType,
        p_description: description,
        p_metadata: metadata
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error logging activity:', error);
    }
  }, [user?.id]);

  // Set up real-time subscription for activities
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel('activities-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'real_time_activities',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          const newActivity = payload.new as RealTimeActivity;
          setActivities(prev => [newActivity, ...prev.slice(0, 19)]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  // Initial fetch
  useEffect(() => {
    if (user?.id) {
      fetchActivities();
    }
  }, [user?.id, fetchActivities]);

  return {
    activities,
    isLoading,
    logActivity,
    refetch: fetchActivities
  };
};
