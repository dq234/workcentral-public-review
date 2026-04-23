import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface PersonalActivity {
  id: string;
  user_id: string;
  activity_type: string;
  title: string;
  description?: string;
  metadata: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export const usePersonalActivity = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState<PersonalActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchActivities = async (limit: number = 50) => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const { data, error } = await supabase
        .from('personal_activity_log')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      setActivities((data || []).map(activity => ({
        ...activity,
        metadata: activity.metadata as Record<string, any>
      })));
    } catch (err) {
      console.error('Error fetching personal activity:', err);
      setError('Failed to load activity log');
    } finally {
      setLoading(false);
    }
  };

  const logActivity = async (
    activityType: string,
    title: string,
    description?: string,
    metadata: Record<string, any> = {}
  ) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase.rpc('log_personal_activity', {
        p_user_id: user.id,
        p_activity_type: activityType,
        p_title: title,
        p_description: description,
        p_metadata: metadata
      });

      if (error) throw error;
      
      // Refresh activities
      await fetchActivities();
      
      return data;
    } catch (err) {
      console.error('Error logging activity:', err);
      throw err;
    }
  };

  const getActivitiesByType = (type: string) => {
    return activities.filter(activity => activity.activity_type === type);
  };

  const getRecentActivities = (hours: number = 24) => {
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
    return activities.filter(activity => new Date(activity.created_at) >= cutoff);
  };

  // Set up real-time subscription
  useEffect(() => {
    if (!user) return;

    fetchActivities();

    const channel = supabase
      .channel('personal-activity-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'personal_activity_log',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          const newActivity = payload.new as PersonalActivity;
          setActivities(prev => [newActivity, ...prev.slice(0, 49)]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return {
    activities,
    loading,
    error,
    fetchActivities,
    logActivity,
    getActivitiesByType,
    getRecentActivities
  };
};