
import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChatAnalyticsProps } from './chat/types';
import { fetchChatAnalytics } from './chat/utils';
import StatsCards from './chat/StatsCards';
import OverviewTab from './chat/OverviewTab';
import MessagesTab from './chat/MessagesTab';
import TopicsTab from './chat/TopicsTab';
import LoadingState from './chat/LoadingState';
import ErrorState from './chat/ErrorState';

const ChatAnalytics: React.FC<ChatAnalyticsProps> = ({ timeRange = 'week' }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analyticsData, setAnalyticsData] = useState({
    totalSessions: 0,
    totalMessages: 0,
    aiMessages: 0,
    userMessages: 0,
    averageResponseTime: 0,
    messagesByDay: [],
    messageTypes: [],
    popularTopics: [],
  });

  useEffect(() => {
    const loadAnalytics = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await fetchChatAnalytics(timeRange);
        setAnalyticsData(data);
      } catch (err: any) {
        console.error('Error fetching chat analytics:', err);
        setError(err.message || 'Failed to load chat analytics');
      } finally {
        setIsLoading(false);
      }
    };

    loadAnalytics();
  }, [timeRange]);

  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  return (
    <div className="space-y-6">
      <StatsCards analyticsData={analyticsData} />

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="messages">Message Analysis</TabsTrigger>
          <TabsTrigger value="topics">Popular Topics</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <OverviewTab analyticsData={analyticsData} />
        </TabsContent>
        
        <TabsContent value="messages" className="space-y-4">
          <MessagesTab analyticsData={analyticsData} />
        </TabsContent>
        
        <TabsContent value="topics" className="space-y-4">
          <TopicsTab analyticsData={analyticsData} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ChatAnalytics;
