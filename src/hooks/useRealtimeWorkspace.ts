import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

interface WorkspaceActivity {
  id: string;
  workspace_id: string;
  user_id: string | null;
  action: string;
  details: any;
  created_at: string;
}

interface UserPresence {
  user_id: string;
  workspace_id: string;
  status: 'online' | 'away' | 'offline';
  last_seen: string;
  current_page?: string;
  user_info?: {
    first_name?: string;
    last_name?: string;
    email?: string;
    avatar_url?: string;
  };
}

export const useRealtimeWorkspace = (workspaceId?: string) => {
  const { user } = useAuth();
  const [activities, setActivities] = useState<WorkspaceActivity[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<UserPresence[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!workspaceId || !user) return;

    console.log('🔗 Setting up real-time workspace connection for:', workspaceId);

    // Create channel for this specific workspace
    const channel = supabase.channel(`workspace-${workspaceId}`, {
      config: {
        presence: {
          key: user.id,
        },
      },
    });

    // Listen to workspace activities
    channel
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'workspace_activity_logs',
          filter: `workspace_id=eq.${workspaceId}`,
        },
        (payload) => {
          console.log('📝 New workspace activity:', payload);
          const newActivity = payload.new as WorkspaceActivity;
          
          setActivities((prev) => {
            // Add new activity and keep only latest 50
            const updated = [newActivity, ...prev].slice(0, 50);
            return updated;
          });

          // Show toast for significant activities (but not for current user)
          if (newActivity.user_id !== user.id) {
            const activityMessages: Record<string, string> = {
              member_added: 'New member joined the workspace',
              member_removed: 'Member left the workspace',
              workspace_updated: 'Workspace settings updated',
              project_created: 'New project created',
              file_uploaded: 'New file uploaded',
            };

            const message = activityMessages[newActivity.action];
            if (message) {
              toast.info(message, {
                description: `Activity in workspace`,
                duration: 3000,
              });
            }
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'workspace_members',
          filter: `workspace_id=eq.${workspaceId}`,
        },
        (payload) => {
          console.log('👥 New workspace member:', payload);
          toast.success('New member joined the workspace!');
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'workspace_members',
          filter: `workspace_id=eq.${workspaceId}`,
        },
        (payload) => {
          console.log('👋 Member left workspace:', payload);
          toast.info('A member left the workspace');
        }
      );

    // Handle presence (online users)
    channel
      .on('presence', { event: 'sync' }, () => {
        console.log('🟢 Presence sync:', channel.presenceState());
        const state = channel.presenceState();
        
        const users: UserPresence[] = [];
        Object.keys(state).forEach((userId) => {
          const userPresences = state[userId] as any[];
          if (userPresences.length > 0) {
            const latestPresence = userPresences[0];
            users.push({
              user_id: userId,
              workspace_id: workspaceId,
              status: 'online',
              last_seen: new Date().toISOString(),
              current_page: latestPresence.current_page,
              user_info: latestPresence.user_info,
            });
          }
        });
        
        setOnlineUsers(users);
        console.log('👥 Online users updated:', users.length);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('🔵 User joined:', key, newPresences);
        const userInfo = newPresences[0]?.user_info;
        if (key !== user.id && userInfo) {
          toast.success(`${userInfo.first_name || userInfo.email} is now online`, {
            description: 'Just joined the workspace',
            duration: 2000,
          });
        }
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('🔴 User left:', key, leftPresences);
        const userInfo = leftPresences[0]?.user_info;
        if (key !== user.id && userInfo) {
          toast.info(`${userInfo.first_name || userInfo.email} went offline`, {
            duration: 2000,
          });
        }
      });

    // Subscribe to the channel
    channel.subscribe(async (status) => {
      console.log('📡 Subscription status:', status);
      
      if (status === 'SUBSCRIBED') {
        setIsConnected(true);
        
        // Track our presence
        const userProfile = await supabase
          .from('profiles')
          .select('first_name, last_name, email, avatar_url')
          .eq('id', user.id)
          .single();

        const presenceData = {
          user_id: user.id,
          workspace_id: workspaceId,
          status: 'online',
          current_page: window.location.pathname,
          user_info: userProfile.data || { email: user.email },
          last_seen: new Date().toISOString(),
        };

        await channel.track(presenceData);
        console.log('✅ Tracking presence:', presenceData);
      } else {
        setIsConnected(false);
      }
    });

    // Update current page when route changes
    const handleRouteChange = () => {
      channel.track({
        current_page: window.location.pathname,
        last_seen: new Date().toISOString(),
      });
    };

    window.addEventListener('popstate', handleRouteChange);

    // Cleanup
    return () => {
      console.log('🧹 Cleaning up real-time workspace connection');
      window.removeEventListener('popstate', handleRouteChange);
      supabase.removeChannel(channel);
      setIsConnected(false);
      setOnlineUsers([]);
    };
  }, [workspaceId, user?.id]);

  // Send activity update
  const sendActivity = async (action: string, details: any = {}) => {
    if (!workspaceId || !user) return;

    try {
      const { error } = await supabase
        .from('workspace_activity_logs')
        .insert({
          workspace_id: workspaceId,
          user_id: user.id,
          action: action as any, // Type assertion for custom actions
          details,
        });

      if (error) {
        console.error('Failed to send activity:', error);
      }
    } catch (error) {
      console.error('Error sending activity:', error);
    }
  };

  // Load initial activities
  useEffect(() => {
    if (!workspaceId) return;

    const loadActivities = async () => {
      const { data, error } = await supabase
        .from('workspace_activity_logs')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Failed to load activities:', error);
        return;
      }

      setActivities(data || []);
    };

    loadActivities();
  }, [workspaceId]);

  return {
    activities,
    onlineUsers,
    isConnected,
    sendActivity,
  };
};
