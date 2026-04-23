import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, Clock, User, Calendar, FileText, MessageSquare } from 'lucide-react';

const AppActivityPage: React.FC = () => {
  const activities = [
    {
      id: 1,
      type: 'project',
      action: 'Updated project status',
      description: 'Changed Q4 Planning project status to "In Review"',
      timestamp: '2 hours ago',
      icon: FileText,
      category: 'Project'
    },
    {
      id: 2,
      type: 'message',
      action: 'Sent message',
      description: 'Replied to team discussion about budget allocation',
      timestamp: '4 hours ago',
      icon: MessageSquare,
      category: 'Communication'
    },
    {
      id: 3,
      type: 'goal',
      action: 'Updated goal progress',
      description: 'Marked 25% progress on leadership training completion',
      timestamp: '1 day ago',
      icon: Activity,
      category: 'Goals'
    },
    {
      id: 4,
      type: 'calendar',
      action: 'Scheduled meeting',
      description: 'Created monthly team review meeting for next week',
      timestamp: '2 days ago',
      icon: Calendar,
      category: 'Calendar'
    },
    {
      id: 5,
      type: 'project',
      action: 'Created task',
      description: 'Added new task: "Review client feedback and implement changes"',
      timestamp: '3 days ago',
      icon: FileText,
      category: 'Project'
    }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'project': return FileText;
      case 'message': return MessageSquare;
      case 'goal': return Activity;
      case 'calendar': return Calendar;
      default: return Activity;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Project': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'Communication': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'Goals': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'Calendar': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const todayActivities = activities.filter(a => a.timestamp.includes('hour'));
  const thisWeekActivities = activities.filter(a => a.timestamp.includes('day'));

  return (
    <>
      <Helmet>
        <title>Activity Log | WorkCentral</title>
        <meta name="description" content="View your recent activities and interactions" />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Activity className="h-8 w-8" />
            Activity Log
          </h1>
          <p className="text-muted-foreground">Track your recent activities and interactions</p>
        </div>

        {/* Activity Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{activities.length}</p>
                  <p className="text-xs text-muted-foreground">Total Activities</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-2xl font-bold">{todayActivities.length}</p>
                  <p className="text-xs text-muted-foreground">Today</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-2xl font-bold">{thisWeekActivities.length}</p>
                  <p className="text-xs text-muted-foreground">This Week</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5 text-purple-500" />
                <div>
                  <p className="text-2xl font-bold">4</p>
                  <p className="text-xs text-muted-foreground">Categories</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Activity Tabs */}
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">All Activities</TabsTrigger>
            <TabsTrigger value="today">Today</TabsTrigger>
            <TabsTrigger value="week">This Week</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>All Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activities.map((activity) => {
                    const IconComponent = getActivityIcon(activity.type);
                    return (
                      <div key={activity.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                        <div className="p-2 bg-muted rounded-full">
                          <IconComponent className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium text-sm">{activity.action}</p>
                              <p className="text-xs text-muted-foreground mt-1">{activity.description}</p>
                            </div>
                            <div className="flex items-center gap-2 ml-4">
                              <Badge className={getCategoryColor(activity.category)}>
                                {activity.category}
                              </Badge>
                              <span className="text-xs text-muted-foreground whitespace-nowrap">
                                {activity.timestamp}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="today" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Today's Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {todayActivities.map((activity) => {
                    const IconComponent = getActivityIcon(activity.type);
                    return (
                      <div key={activity.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                        <div className="p-2 bg-muted rounded-full">
                          <IconComponent className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium text-sm">{activity.action}</p>
                              <p className="text-xs text-muted-foreground mt-1">{activity.description}</p>
                            </div>
                            <div className="flex items-center gap-2 ml-4">
                              <Badge className={getCategoryColor(activity.category)}>
                                {activity.category}
                              </Badge>
                              <span className="text-xs text-muted-foreground whitespace-nowrap">
                                {activity.timestamp}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="week" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>This Week's Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {thisWeekActivities.map((activity) => {
                    const IconComponent = getActivityIcon(activity.type);
                    return (
                      <div key={activity.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                        <div className="p-2 bg-muted rounded-full">
                          <IconComponent className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium text-sm">{activity.action}</p>
                              <p className="text-xs text-muted-foreground mt-1">{activity.description}</p>
                            </div>
                            <div className="flex items-center gap-2 ml-4">
                              <Badge className={getCategoryColor(activity.category)}>
                                {activity.category}
                              </Badge>
                              <span className="text-xs text-muted-foreground whitespace-nowrap">
                                {activity.timestamp}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default AppActivityPage;