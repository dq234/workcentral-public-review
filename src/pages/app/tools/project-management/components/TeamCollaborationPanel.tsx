import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ActivityFeed } from './ActivityFeed';
import { NotificationCenter } from './NotificationCenter';
import { Activity, Bell, Users } from 'lucide-react';

interface TeamCollaborationPanelProps {
  workspaceId: string;
}

export const TeamCollaborationPanel: React.FC<TeamCollaborationPanelProps> = ({ workspaceId }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Team Collaboration
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="activity" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="activity" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Activity Feed
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notifications
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="activity" className="mt-4">
            <ActivityFeed workspaceId={workspaceId} />
          </TabsContent>
          
          <TabsContent value="notifications" className="mt-4">
            <div className="text-center">
              <NotificationCenter />
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};