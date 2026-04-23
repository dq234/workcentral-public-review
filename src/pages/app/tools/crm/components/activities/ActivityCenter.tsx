import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Phone, 
  Calendar, 
  CheckSquare, 
  MessageCircle,
  Activity,
  BarChart3
} from 'lucide-react';

// Import specialized components
import CallManagement from './CallManagement';
import MeetingScheduler from './MeetingScheduler';
import TaskManager from './TaskManager';
import ActivityFeed from './ActivityFeed';
import ActivityAnalytics from './ActivityAnalytics';

const ActivityCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState('feed');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10">
          <Activity className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Activity Center</h2>
          <p className="text-muted-foreground">Track and manage all your customer interactions</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="feed" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Activity Feed
          </TabsTrigger>
          <TabsTrigger value="calls" className="flex items-center gap-2">
            <Phone className="h-4 w-4" />
            Calls
          </TabsTrigger>
          <TabsTrigger value="meetings" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Meetings
          </TabsTrigger>
          <TabsTrigger value="tasks" className="flex items-center gap-2">
            <CheckSquare className="h-4 w-4" />
            Tasks
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="feed">
          <ActivityFeed />
        </TabsContent>

        <TabsContent value="calls">
          <CallManagement />
        </TabsContent>

        <TabsContent value="meetings">
          <MeetingScheduler />
        </TabsContent>

        <TabsContent value="tasks">
          <TaskManager />
        </TabsContent>

        <TabsContent value="analytics">
          <ActivityAnalytics />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ActivityCenter;