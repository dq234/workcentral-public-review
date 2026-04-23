import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  UserPlus, 
  RotateCcw, 
  Clock, 
  MousePointer, 
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

interface UserEngagementProps {
  data: {
    totalUsers: number;
    activeUsers: number;
    newUsers: number;
    returningUsers: number;
    averageSessionDuration: number;
    sessionsPerUser: number;
    bounceRate: number;
  };
}

export const UserEngagementOverview: React.FC<UserEngagementProps> = ({ data }) => {
  const metrics = [
    {
      title: 'Total Users',
      value: data.totalUsers.toLocaleString(),
      icon: Users,
      change: '+12.5%',
      trend: 'up' as const,
      description: 'All registered users',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Active Users',
      value: data.activeUsers.toLocaleString(),
      icon: UserPlus,
      change: '+8.2%',
      trend: 'up' as const,
      description: 'Users active in period',
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'New Users',
      value: data.newUsers.toLocaleString(),
      icon: TrendingUp,
      change: '+15.3%',
      trend: 'up' as const,
      description: 'First-time users',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Returning Users',
      value: data.returningUsers.toLocaleString(),
      icon: RotateCcw,
      change: '+4.7%',
      trend: 'up' as const,
      description: 'Repeat visitors',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      title: 'Avg Session Duration',
      value: `${Math.floor(data.averageSessionDuration / 60)}m ${data.averageSessionDuration % 60}s`,
      icon: Clock,
      change: '+2.1%',
      trend: 'up' as const,
      description: 'Time spent per session',
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-50'
    },
    {
      title: 'Sessions per User',
      value: data.sessionsPerUser.toString(),
      icon: MousePointer,
      change: '-1.8%',
      trend: 'down' as const,
      description: 'Average sessions per user',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50'
    }
  ];

  const engagementScore = Math.round(
    ((data.activeUsers / data.totalUsers) * 40) +
    ((1 - (data.bounceRate / 100)) * 30) +
    (Math.min(data.sessionsPerUser / 5, 1) * 30)
  );

  return (
    <div className="space-y-6">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <Card key={index}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">
                      {metric.title}
                    </p>
                    <div className="flex items-center gap-2">
                      <p className="text-2xl font-bold">{metric.value}</p>
                      <div className={`flex items-center gap-1 ${
                        metric.trend === 'up' ? 'text-green-600' : 'text-red-500'
                      }`}>
                        {metric.trend === 'up' ? 
                          <ArrowUpRight className="h-4 w-4" /> : 
                          <ArrowDownRight className="h-4 w-4" />
                        }
                        <span className="text-xs font-medium">{metric.change}</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {metric.description}
                    </p>
                  </div>
                  <div className={`p-3 rounded-xl ${metric.bgColor}`}>
                    <Icon className={`h-6 w-6 ${metric.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Engagement Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Engagement Score */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              User Engagement Score
            </CardTitle>
            <CardDescription>
              Overall engagement health of your user base
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold text-blue-600">
                {engagementScore}%
              </div>
              <Badge 
                variant={engagementScore >= 80 ? "default" : engagementScore >= 60 ? "secondary" : "destructive"}
                className="text-xs"
              >
                {engagementScore >= 80 ? 'Excellent' : engagementScore >= 60 ? 'Good' : 'Needs Improvement'}
              </Badge>
            </div>
            <Progress value={engagementScore} className="h-3" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Active User Rate</span>
                <span className="font-medium">
                  {Math.round((data.activeUsers / data.totalUsers) * 100)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Low Bounce Rate</span>
                <span className="font-medium">
                  {Math.round(100 - data.bounceRate)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Session Quality</span>
                <span className="font-medium">
                  {Math.round(Math.min(data.sessionsPerUser / 5, 1) * 100)}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-green-600" />
              User Distribution
            </CardTitle>
            <CardDescription>
              Breakdown of new vs returning users
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm font-medium">Returning Users</span>
                </div>
                <div className="text-right">
                  <div className="font-bold">{data.returningUsers.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">
                    {Math.round((data.returningUsers / data.activeUsers) * 100)}%
                  </div>
                </div>
              </div>
              <Progress 
                value={(data.returningUsers / data.activeUsers) * 100} 
                className="h-2" 
              />
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-sm font-medium">New Users</span>
                </div>
                <div className="text-right">
                  <div className="font-bold">{data.newUsers.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">
                    {Math.round((data.newUsers / data.activeUsers) * 100)}%
                  </div>
                </div>
              </div>
              <Progress 
                value={(data.newUsers / data.activeUsers) * 100} 
                className="h-2" 
              />
            </div>

            <div className="pt-4 border-t">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Bounce Rate</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{data.bounceRate.toFixed(1)}%</span>
                  <Badge 
                    variant={data.bounceRate < 40 ? "default" : data.bounceRate < 60 ? "secondary" : "destructive"}
                    className="text-xs"
                  >
                    {data.bounceRate < 40 ? 'Great' : data.bounceRate < 60 ? 'Good' : 'High'}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};