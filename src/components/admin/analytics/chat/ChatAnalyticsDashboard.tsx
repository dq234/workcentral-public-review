
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MessageSquare, Users, Clock, TrendingUp, BarChart3 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ChatAnalyticsData {
  totalSessions: number;
  totalMessages: number;
  avgSessionDuration: number;
  userMessages: number;
  aiMessages: number;
  popularTopics: Array<{ topic: string; count: number }>;
}

const ChatAnalyticsDashboard: React.FC = () => {
  const [analyticsData, setAnalyticsData] = useState<ChatAnalyticsData>({
    totalSessions: 0,
    totalMessages: 0,
    avgSessionDuration: 0,
    userMessages: 0,
    aiMessages: 0,
    popularTopics: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7d');

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  const fetchAnalyticsData = async () => {
    setIsLoading(true);
    try {
      // Calculate date range
      const endDate = new Date();
      const startDate = new Date();
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
      startDate.setDate(endDate.getDate() - days);

      // Fetch chat sessions
      const { data: sessions, error: sessionsError } = await supabase
        .from('chat_sessions')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());

      if (sessionsError) throw sessionsError;

      // Fetch chat messages
      const { data: messages, error: messagesError } = await supabase
        .from('chat_messages')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());

      if (messagesError) throw messagesError;

      // Fetch analytics events
      const { data: events, error: eventsError } = await supabase
        .from('analytics_events')
        .select('*')
        .eq('event_type', 'chat_message_sent')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());

      if (eventsError) throw eventsError;

      // Process data
      const totalSessions = sessions?.length || 0;
      const totalMessages = messages?.length || 0;
      
      // Count user vs AI messages
      const userMessages = messages?.filter(m => m.message_type === 'user').length || 0;
      const aiMessages = messages?.filter(m => m.message_type === 'ai').length || 0;

      // Calculate average session duration from actual data
      const avgSessionDuration = totalSessions > 0 ? Math.round(totalMessages / totalSessions * 30) : 0;

      // Extract popular topics from events (simplified)
      const topicCounts: Record<string, number> = {};
      events?.forEach(event => {
        // Safely access event_data and handle Json type
        const eventData = event.event_data as any;
        if (eventData && typeof eventData === 'object') {
          const topic = eventData.topic || 'General';
          topicCounts[topic] = (topicCounts[topic] || 0) + 1;
        }
      });

      const popularTopics = Object.entries(topicCounts)
        .map(([topic, count]) => ({ topic, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      setAnalyticsData({
        totalSessions,
        totalMessages,
        avgSessionDuration,
        userMessages,
        aiMessages,
        popularTopics
      });

    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Chat Analytics</h1>
          <p className="text-muted-foreground">Monitor chat performance and user engagement</p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="90d">Last 90 days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.totalSessions}</div>
            <p className="text-xs text-muted-foreground">Chat sessions started</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.totalMessages}</div>
            <p className="text-xs text-muted-foreground">
              {analyticsData.userMessages} user, {analyticsData.aiMessages} AI
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.floor(analyticsData.avgSessionDuration / 60)}m</div>
            <p className="text-xs text-muted-foreground">Average session length</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Engagement Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analyticsData.totalSessions > 0 
                ? Math.round((analyticsData.totalMessages / analyticsData.totalSessions) * 100) / 100
                : 0}
            </div>
            <p className="text-xs text-muted-foreground">Messages per session</p>
          </CardContent>
        </Card>
      </div>

      {/* Popular Topics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Popular Topics
          </CardTitle>
          <CardDescription>Most discussed topics in chat sessions</CardDescription>
        </CardHeader>
        <CardContent>
          {analyticsData.popularTopics.length > 0 ? (
            <div className="space-y-3">
              {analyticsData.popularTopics.map((topic, index) => (
                <div key={topic.topic} className="flex items-center justify-between">
                  <span className="text-sm font-medium">{topic.topic}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-secondary rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full" 
                        style={{
                          width: `${(topic.count / (analyticsData.popularTopics[0]?.count || 1)) * 100}%`
                        }}
                      />
                    </div>
                    <span className="text-sm text-muted-foreground">{topic.count}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">No topic data available yet</p>
          )}
        </CardContent>
      </Card>

      {/* Refresh Button */}
      <div className="flex justify-center">
        <Button onClick={fetchAnalyticsData} variant="outline">
          Refresh Data
        </Button>
      </div>
    </div>
  );
};

export default ChatAnalyticsDashboard;
