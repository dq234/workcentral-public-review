import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Users, Clock, BarChart3, Plus } from 'lucide-react';

export const ProjectCalendarView: React.FC = () => {
  return (
    <div className="text-center py-12">
      <Calendar className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
      <h3 className="text-xl font-semibold mb-2">Project Calendar</h3>
      <p className="text-muted-foreground mb-4">
        Interactive calendar view with deadlines, milestones, and team schedules
      </p>
      <Button>
        <Plus className="mr-2 h-4 w-4" />
        Add Event
      </Button>
    </div>
  );
};

export const ProjectReportsAnalytics: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Project Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                Earned value management, velocity charts, and resource utilization
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Team Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                Workload balancing, productivity metrics, and burndown charts
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export const ProjectAutomationBlueprints: React.FC = () => {
  return (
    <div className="text-center py-12">
      <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 border border-purple-200 rounded-lg p-8">
        <div className="flex items-center justify-center mb-4">
          <Badge className="bg-purple-500 text-white px-4 py-2">
            Zoho Blueprints Style
          </Badge>
        </div>
        <h3 className="text-xl font-semibold mb-2">Project Automation Blueprints</h3>
        <p className="text-muted-foreground mb-6">
          Create custom workflows and automations for project processes, similar to Zoho's Blueprint feature
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="p-4 bg-white rounded-lg border">
            <h4 className="font-medium mb-2">Task Automation</h4>
            <p className="text-sm text-muted-foreground">
              Auto-assign tasks, set deadlines, and trigger notifications
            </p>
          </div>
          <div className="p-4 bg-white rounded-lg border">
            <h4 className="font-medium mb-2">Approval Workflows</h4>
            <p className="text-sm text-muted-foreground">
              Custom approval processes for deliverables and milestones
            </p>
          </div>
          <div className="p-4 bg-white rounded-lg border">
            <h4 className="font-medium mb-2">Status Updates</h4>
            <p className="text-sm text-muted-foreground">
              Automatic status changes based on completion criteria
            </p>
          </div>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Blueprint
        </Button>
      </div>
    </div>
  );
};