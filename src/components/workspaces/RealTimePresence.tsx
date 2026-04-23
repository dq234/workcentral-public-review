import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Users, Wifi, WifiOff, Clock, Activity } from "lucide-react";
import { useWorkspace } from "@/hooks/useWorkspace";
import { supabase } from "@/integrations/supabase/client";

interface UserPresence {
  user_id: string;
  online_at: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  current_activity?: string;
  device_info?: {
    type: string;
    browser: string;
  };
  profile?: {
    first_name: string;
    last_name: string;
    email: string;
    avatar_url?: string;
  };
}

export const RealTimePresence = () => {
  const { activeWorkspace, workspaceMembers } = useWorkspace();
  const [presenceData, setPresenceData] = useState<UserPresence[]>([]);
  const [myStatus, setMyStatus] = useState<'online' | 'away' | 'busy'>('online');

  useEffect(() => {
    if (!activeWorkspace?.id) return;

    const channel = supabase.channel(`workspace-presence-${activeWorkspace.id}`)
      .on('presence', { event: 'sync' }, () => {
        const newState = channel.presenceState();
        const users: UserPresence[] = [];
        
        for (const userId in newState) {
          const presences = newState[userId] as any[];
          if (presences.length > 0) {
            const latestPresence = presences[0];
            const memberProfile = workspaceMembers?.find(m => m.user_id === userId)?.profile;
            
            users.push({
              user_id: userId,
              online_at: latestPresence.online_at,
              status: latestPresence.status || 'online',
              current_activity: latestPresence.current_activity,
              device_info: latestPresence.device_info,
              profile: memberProfile ? {
                first_name: memberProfile.first_name || '',
                last_name: memberProfile.last_name || '',
                email: memberProfile.email || '',
                avatar_url: memberProfile.avatar_url
              } : undefined
            });
          }
        }
        
        setPresenceData(users);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('User joined:', key, newPresences);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('User left:', key, leftPresences);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          // Track our presence
          await channel.track({
            online_at: new Date().toISOString(),
            status: myStatus,
            current_activity: 'Viewing workspace',
            device_info: {
              type: 'desktop',
              browser: navigator.userAgent.includes('Chrome') ? 'Chrome' : 'Other'
            }
          });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeWorkspace?.id, myStatus, workspaceMembers]);

  const updateMyStatus = async (newStatus: 'online' | 'away' | 'busy') => {
    setMyStatus(newStatus);
    
    const channel = supabase.channel(`workspace-presence-${activeWorkspace?.id}`);
    await channel.track({
      online_at: new Date().toISOString(),
      status: newStatus,
      current_activity: newStatus === 'busy' ? 'In a meeting' : 'Available',
      device_info: {
        type: 'desktop',
        browser: navigator.userAgent.includes('Chrome') ? 'Chrome' : 'Other'
      }
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'busy': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <Wifi className="h-3 w-3" />;
      case 'away': return <Clock className="h-3 w-3" />;
      case 'busy': return <Activity className="h-3 w-3" />;
      default: return <WifiOff className="h-3 w-3" />;
    }
  };

  const onlineUsers = presenceData.filter(user => user.status !== 'offline');
  const offlineUsers = workspaceMembers?.filter(member => 
    !presenceData.some(presence => presence.user_id === member.user_id)
  ) || [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Team Presence
              </CardTitle>
              <CardDescription>
                See who's online and collaborate in real-time
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={myStatus === 'online' ? 'default' : 'outline'}
                onClick={() => updateMyStatus('online')}
              >
                <Wifi className="h-4 w-4 mr-1" />
                Online
              </Button>
              <Button
                size="sm"
                variant={myStatus === 'away' ? 'default' : 'outline'}
                onClick={() => updateMyStatus('away')}
              >
                <Clock className="h-4 w-4 mr-1" />
                Away
              </Button>
              <Button
                size="sm"
                variant={myStatus === 'busy' ? 'default' : 'outline'}
                onClick={() => updateMyStatus('busy')}
              >
                <Activity className="h-4 w-4 mr-1" />
                Busy
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                Online ({onlineUsers.length})
              </h4>
              <div className="space-y-3">
                {onlineUsers.map((user) => (
                  <div key={user.user_id} className="flex items-center gap-3">
                    <div className="relative">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.profile?.avatar_url} />
                        <AvatarFallback>
                          {user.profile?.first_name?.[0]}{user.profile?.last_name?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background ${getStatusColor(user.status)}`}>
                        <div className="h-full w-full flex items-center justify-center text-white">
                          {getStatusIcon(user.status)}
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium truncate">
                          {user.profile?.first_name} {user.profile?.last_name}
                        </p>
                        <Badge variant="outline" className="text-xs capitalize">
                          {user.status}
                        </Badge>
                      </div>
                      {user.current_activity && (
                        <p className="text-xs text-muted-foreground truncate">
                          {user.current_activity}
                        </p>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(user.online_at).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                  </div>
                ))}
                {onlineUsers.length === 0 && (
                  <p className="text-sm text-muted-foreground">No one is currently online</p>
                )}
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <div className="h-2 w-2 bg-gray-500 rounded-full"></div>
                Offline ({offlineUsers.length})
              </h4>
              <div className="space-y-3">
                {offlineUsers.slice(0, 5).map((member) => (
                  <div key={member.user_id} className="flex items-center gap-3 opacity-60">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={member.profile?.avatar_url} />
                      <AvatarFallback>
                        {member.profile?.first_name?.[0]}{member.profile?.last_name?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {member.profile?.first_name} {member.profile?.last_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Last seen recently
                      </p>
                    </div>
                  </div>
                ))}
                {offlineUsers.length > 5 && (
                  <p className="text-xs text-muted-foreground">
                    +{offlineUsers.length - 5} more offline
                  </p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};