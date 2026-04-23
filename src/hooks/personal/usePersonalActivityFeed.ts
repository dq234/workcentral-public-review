import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface PersonalActivity {
  id: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export const usePersonalActivityFeed = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState<PersonalActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch real activity feed from database

  const fetchActivities = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      
      // For now, create some demo activities until the table is properly set up
      const demoActivities: PersonalActivity[] = [
        {
          id: '1',
          type: 'goal_progress',
          title: 'Goal Progress Updated',
          description: 'Advanced 15% on project management certification',
          icon: 'target',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          metadata: { goalId: '1', progressIncrease: 15 }
        },
        {
          id: '2',
          type: 'workspace_activity',
          title: 'Joined Marketing Workspace',
          description: 'You became a member of the Marketing team workspace',
          icon: 'users',
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          metadata: { workspaceId: 'ws-1', workspaceName: 'Marketing' }
        },
        {
          id: '3',
          type: 'subscription_update',
          title: 'Subscription Upgraded',
          description: 'Successfully upgraded to Professional plan',
          icon: 'crown',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          metadata: { planName: 'Professional', previousPlan: 'Starter' }
        }
      ];
      
      setActivities(demoActivities);
    } catch (err) {
      console.error('Error fetching personal activities:', err);
      setError('Failed to load activity feed');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (activityId: string) => {
    // Activity marking as read can be implemented later if needed
    console.log('Mark as read:', activityId);
  };

  const markAllAsRead = async () => {
    // Mark all as read can be implemented later if needed
    console.log('Mark all as read');
  };

  useEffect(() => {
    fetchActivities();
  }, [user]);

  return {
    activities,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    refetch: fetchActivities
  };
};