import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Users,
  MessageSquare,
  Activity,
  BarChart3,
  Clock,
  Globe,
  Monitor,
  RefreshCw
} from 'lucide-react';
import { 
  visitorSessionsTable, 
  chatConversationsTable, 
  visitorPageViewsTable 
} from '@/integrations/supabase/mock-db-types';
import { VisitorSession, ChatConversation } from '@/types/visitor';

export const VisitorDashboard: React.FC = () => {
  const [activeSessions, setActiveSessions] = useState<VisitorSession[]>([]);
  const [recentSessions, setRecentSessions] = useState<VisitorSession[]>([]);
  const [activeChats, setActiveChats] = useState<ChatConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalVisitors: 0,
    activeVisitors: 0,
    totalPageViews: 0,
    totalChats: 0,
    avgEngagement: 0
  });
  
  // Fetch visitor data
  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Get active sessions
      const { data: activeSessionsData, error: activeSessionsError } = await visitorSessionsTable()
        .select('*')
        .eq('is_active', true)
        .order('session_start', { ascending: false });
        
      if (activeSessionsError) throw activeSessionsError;
      
      // Get recent sessions
      const { data: recentSessionsData, error: recentSessionsError } = await visitorSessionsTable()
        .select('*')
        .order('session_start', { ascending: false })
        .limit(20);
        
      if (recentSessionsError) throw recentSessionsError;
      
      // Get active chats
      const { data: activeChatsData, error: activeChatsError } = await chatConversationsTable()
        .select('*')
        .eq('status', 'active')
        .is('ended_at', null)
        .order('started_at', { ascending: false });
        
      if (activeChatsError) throw activeChatsError;
      
      // Get visitor count
      const { count: totalVisitors, error: totalVisitorsError } = await supabase
        .from('visitors')
        .select('*', { count: 'exact', head: true });
        
      if (totalVisitorsError) throw totalVisitorsError;
      
      // Get page view count
      const { count: totalPageViews, error: totalPageViewsError } = await visitorPageViewsTable()
        .select('*', { count: 'exact', head: true });
        
      if (totalPageViewsError) throw totalPageViewsError;
      
      // Get chat count
      const { count: totalChats, error: totalChatsError } = await chatConversationsTable()
        .select('*', { count: 'exact', head: true });
        
      if (totalChatsError) throw totalChatsError;
      
      // Calculate average engagement
      const { data: engagementData, error: engagementError } = await visitorSessionsTable()
        .select('engagement_score');
        
      if (engagementError) throw engagementError;
      
      // Safely handle engagement calculation with type checking
      let avgEngagement = 0;
      if (engagementData && engagementData.length > 0) {
        const validScores = engagementData
          .filter(item => typeof item.engagement_score === 'number')
          .map(item => item.engagement_score as number);
          
        const engagementTotal = validScores.reduce((acc, curr) => acc + curr, 0);
        avgEngagement = validScores.length > 0 ? engagementTotal / validScores.length : 0;
      }
      
      // Update state with type casting for safety
      setActiveSessions(activeSessionsData as VisitorSession[]);
      setRecentSessions(recentSessionsData as VisitorSession[]);
      setActiveChats(activeChatsData as ChatConversation[]);
      setStats({
        totalVisitors: totalVisitors || 0,
        activeVisitors: (activeSessionsData?.length || 0),
        totalPageViews: totalPageViews || 0,
        totalChats: totalChats || 0,
        avgEngagement: Math.round(avgEngagement * 10) / 10
      });
    } catch (err) {
      console.error('Error fetching visitor data:', err);
    } finally {
      setLoading(false);
    }
  };
  
  // Fetch data on component mount
  useEffect(() => {
    fetchData();
    
    // Set up realtime subscription for active sessions
    const sessionChannel = supabase
      .channel('visitor-sessions')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'visitor_sessions'
      }, () => {
        fetchData();
      })
      .subscribe();
      
    // Set up realtime subscription for chats
    const chatChannel = supabase
      .channel('chat-conversations')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'chat_conversations'
      }, () => {
        fetchData();
      })
      .subscribe();
    
    return () => {
      supabase.removeChannel(sessionChannel);
      supabase.removeChannel(chatChannel);
    };
  }, []);
  
  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };
  
  // Calculate session duration
  const calculateDuration = (start: string, end: string | null) => {
    const startDate = new Date(start);
    const endDate = end ? new Date(end) : new Date();
    const durationMs = endDate.getTime() - startDate.getTime();
    const minutes = Math.floor(durationMs / 60000);
    const seconds = Math.floor((durationMs % 60000) / 1000);
    
    return `${minutes}m ${seconds}s`;
  };
  
  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Visitor Tracking Dashboard</h1>
        <Button onClick={fetchData} disabled={loading}>
          <RefreshCw size={16} className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Visitors</p>
                <p className="text-2xl font-bold">{stats.totalVisitors}</p>
              </div>
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Visitors</p>
                <p className="text-2xl font-bold">{stats.activeVisitors}</p>
              </div>
              <Activity className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Page Views</p>
                <p className="text-2xl font-bold">{stats.totalPageViews}</p>
              </div>
              <Globe className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Chat Conversations</p>
                <p className="text-2xl font-bold">{stats.totalChats}</p>
              </div>
              <MessageSquare className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Engagement</p>
                <p className="text-2xl font-bold">{stats.avgEngagement}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Main Content */}
      <Tabs defaultValue="active-sessions">
        <TabsList>
          <TabsTrigger value="active-sessions">
            Active Sessions ({activeSessions.length})
          </TabsTrigger>
          <TabsTrigger value="recent-sessions">
            Recent Sessions
          </TabsTrigger>
          <TabsTrigger value="active-chats">
            Active Chats ({activeChats.length})
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="active-sessions" className="space-y-4">
          {activeSessions.length === 0 ? (
            <Card>
              <CardContent className="pt-6 flex justify-center items-center h-[200px]">
                <p className="text-muted-foreground">No active sessions</p>
              </CardContent>
            </Card>
          ) : (
            activeSessions.map(session => (
              <Card key={session.id}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8 bg-primary text-primary-foreground">
                        <Users size={16} />
                      </Avatar>
                      <div>
                        <CardTitle className="text-base">
                          Visitor {session.visitor_id.substring(0, 8)}...
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                          Started: {formatDate(session.session_start)}
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                      Active
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center">
                        <Clock size={14} className="mr-1" /> Duration
                      </p>
                      <p className="text-sm">
                        {calculateDuration(session.session_start, session.session_end)}
                      </p>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center">
                        <Globe size={14} className="mr-1" /> Current Page
                      </p>
                      <p className="text-sm truncate">
                        {session.current_page || 'Unknown'}
                      </p>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center">
                        <Monitor size={14} className="mr-1" /> Device
                      </p>
                      <p className="text-sm">
                        {session.device_info?.platform || 'Unknown'}
                      </p>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center">
                        <Activity size={14} className="mr-1" /> Engagement Score
                      </p>
                      <p className="text-sm">
                        {session.engagement_score ?? 'N/A'}
                      </p>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center">
                        <Globe size={14} className="mr-1" /> Referrer
                      </p>
                      <p className="text-sm truncate">
                        {session.referrer || 'Direct Visit'}
                      </p>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center">
                        <Globe size={14} className="mr-1" /> Location
                      </p>
                      <p className="text-sm">
                        {session.location?.country || 'Unknown'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
        
        <TabsContent value="recent-sessions" className="space-y-4">
          {recentSessions.length === 0 ? (
            <Card>
              <CardContent className="pt-6 flex justify-center items-center h-[200px]">
                <p className="text-muted-foreground">No recent sessions</p>
              </CardContent>
            </Card>
          ) : (
            recentSessions.map(session => (
              <Card key={session.id}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8 bg-primary text-primary-foreground">
                        <Users size={16} />
                      </Avatar>
                      <div>
                        <CardTitle className="text-base">
                          Visitor {session.visitor_id.substring(0, 8)}...
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(session.session_start)}
                        </p>
                      </div>
                    </div>
                    <Badge className={session.is_active ? 'bg-green-100 text-green-800 hover:bg-green-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-100'}>
                      {session.is_active ? 'Active' : 'Ended'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center">
                        <Clock size={14} className="mr-1" /> Duration
                      </p>
                      <p className="text-sm">
                        {calculateDuration(session.session_start, session.session_end)}
                      </p>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center">
                        <Globe size={14} className="mr-1" /> Current Page
                      </p>
                      <p className="text-sm truncate">
                        {session.current_page || 'Unknown'}
                      </p>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center">
                        <Activity size={14} className="mr-1" /> Engagement Score
                      </p>
                      <p className="text-sm">
                        {session.engagement_score}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
        
        <TabsContent value="active-chats" className="space-y-4">
          {activeChats.length === 0 ? (
            <Card>
              <CardContent className="pt-6 flex justify-center items-center h-[200px]">
                <p className="text-muted-foreground">No active chats</p>
              </CardContent>
            </Card>
          ) : (
            activeChats.map(chat => (
              <Card key={chat.id}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8 bg-primary text-primary-foreground">
                        <MessageSquare size={16} />
                      </Avatar>
                      <div>
                        <CardTitle className="text-base">
                          Chat with Visitor {chat.visitor_id.substring(0, 8)}...
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                          Started: {formatDate(chat.started_at)}
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                      {chat.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center">
                        <Clock size={14} className="mr-1" /> Duration
                      </p>
                      <p className="text-sm">
                        {calculateDuration(chat.started_at, chat.ended_at)}
                      </p>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center">
                        <Users size={14} className="mr-1" /> Agent
                      </p>
                      <p className="text-sm">
                        {chat.agent_id ? `Agent ${chat.agent_id.substring(0, 8)}...` : 'Unassigned'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Button className="w-full" variant="outline">
                      View Conversation
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
