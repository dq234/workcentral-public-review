
import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { User, Bot, Clock, MessageSquare } from 'lucide-react';
import { AnalyticsData } from './types';

interface StatsCardsProps {
  analyticsData: AnalyticsData;
}

const StatsCards: React.FC<StatsCardsProps> = ({ analyticsData }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{analyticsData.totalSessions}</div>
          <p className="text-xs text-muted-foreground">Chat sessions in selected period</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{analyticsData.totalMessages}</div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="flex items-center">
              <User className="h-3 w-3 mr-1" /> {analyticsData.userMessages} user
            </span>
            <span className="flex items-center">
              <Bot className="h-3 w-3 mr-1" /> {analyticsData.aiMessages} AI
            </span>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Avg. Response Time</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{analyticsData.averageResponseTime}s</div>
          <p className="text-xs text-muted-foreground">
            <Clock className="h-3 w-3 inline mr-1" /> 
            AI response time
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Messages per Session</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {analyticsData.totalSessions ? Math.round(analyticsData.totalMessages / analyticsData.totalSessions) : 0}
          </div>
          <p className="text-xs text-muted-foreground">
            <MessageSquare className="h-3 w-3 inline mr-1" />
            Average engagement
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default StatsCards;
