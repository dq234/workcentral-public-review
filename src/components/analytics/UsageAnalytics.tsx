import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area
} from 'recharts';
import { 
  Users, Activity, Clock, Zap, MousePointer, 
  Download, Smartphone, Monitor, Tablet
} from 'lucide-react';

interface UsageAnalyticsProps {
  dateRange: string;
}

export const UsageAnalytics: React.FC<UsageAnalyticsProps> = ({ dateRange }) => {
  const userActivityData = [
    { hour: '00', active: 12, total: 45 },
    { hour: '02', active: 8, total: 45 },
    { hour: '04', active: 5, total: 45 },
    { hour: '06', active: 15, total: 45 },
    { hour: '08', active: 35, total: 45 },
    { hour: '10', active: 42, total: 45 },
    { hour: '12', active: 38, total: 45 },
    { hour: '14', active: 41, total: 45 },
    { hour: '16', active: 39, total: 45 },
    { hour: '18', active: 28, total: 45 },
    { hour: '20', active: 22, total: 45 },
    { hour: '22', active: 16, total: 45 }
  ];

  const featureUsageData = [
    { feature: 'Document Creation', usage: 87, users: 156 },
    { feature: 'E-Signatures', usage: 92, users: 142 },
    { feature: 'Template Library', usage: 73, users: 98 },
    { feature: 'Collaboration', usage: 68, users: 87 },
    { feature: 'Analytics Dashboard', usage: 45, users: 67 },
    { feature: 'API Integration', usage: 34, users: 23 }
  ];

  const sessionData = [
    { day: 'Mon', sessions: 234, avgDuration: 18.5, bounceRate: 12 },
    { day: 'Tue', sessions: 267, avgDuration: 22.1, bounceRate: 8 },
    { day: 'Wed', sessions: 298, avgDuration: 19.8, bounceRate: 11 },
    { day: 'Thu', sessions: 276, avgDuration: 21.3, bounceRate: 9 },
    { day: 'Fri', sessions: 245, avgDuration: 17.9, bounceRate: 15 },
    { day: 'Sat', sessions: 156, avgDuration: 24.2, bounceRate: 7 },
    { day: 'Sun', sessions: 134, avgDuration: 26.8, bounceRate: 6 }
  ];

  const deviceUsageData = [
    { device: 'Desktop', percentage: 65, users: 1247, color: '#3B82F6' },
    { device: 'Mobile', percentage: 28, users: 538, color: '#10B981' },
    { device: 'Tablet', percentage: 7, users: 134, color: '#F59E0B' }
  ];

  const usageMetrics = [
    { 
      title: 'Daily Active Users', 
      value: '1,247', 
      change: '+12%', 
      icon: Users, 
      color: 'text-blue-600' 
    },
    { 
      title: 'Avg. Session Duration', 
      value: '21.2m', 
      change: '+8%', 
      icon: Clock, 
      color: 'text-green-600' 
    },
    { 
      title: 'Page Views', 
      value: '15,678', 
      change: '+23%', 
      icon: MousePointer, 
      color: 'text-purple-600' 
    },
    { 
      title: 'API Calls', 
      value: '45,123', 
      change: '+15%', 
      icon: Zap, 
      color: 'text-orange-600' 
    }
  ];

  return (
    <div className="space-y-6">
      {/* Usage Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {usageMetrics.map((metric, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{metric.title}</p>
                  <p className="text-2xl font-bold">{metric.value}</p>
                  <Badge variant="secondary" className="mt-1">
                    {metric.change}
                  </Badge>
                </div>
                <metric.icon className={`h-8 w-8 ${metric.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* User Activity & Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Hourly User Activity</CardTitle>
            <CardDescription>Active users throughout the day</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={userActivityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="active" 
                  stroke="#3B82F6" 
                  fill="#3B82F6" 
                  fillOpacity={0.6}
                  name="Active Users"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Session Analytics</CardTitle>
            <CardDescription>Daily session metrics and duration</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={sessionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Bar yAxisId="left" dataKey="sessions" fill="#3B82F6" name="Sessions" />
                <Line 
                  yAxisId="right" 
                  type="monotone" 
                  dataKey="avgDuration" 
                  stroke="#10B981" 
                  strokeWidth={2}
                  name="Avg Duration (min)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Feature Usage & Device Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Feature Usage Statistics</CardTitle>
            <CardDescription>Most popular features and adoption rates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {featureUsageData.map((feature, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{feature.feature}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{feature.users} users</Badge>
                    <span className="text-sm text-muted-foreground">{feature.usage}%</span>
                  </div>
                </div>
                <Progress value={feature.usage} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Device Usage</CardTitle>
            <CardDescription>User distribution by device type</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {deviceUsageData.map((device, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {device.device === 'Desktop' && <Monitor className="h-4 w-4" />}
                    {device.device === 'Mobile' && <Smartphone className="h-4 w-4" />}
                    {device.device === 'Tablet' && <Tablet className="h-4 w-4" />}
                    <span className="font-medium">{device.device}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{device.percentage}%</span>
                </div>
                <Progress value={device.percentage} className="h-2" />
                <p className="text-xs text-muted-foreground">{device.users.toLocaleString()} users</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Usage Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Usage Insights & Recommendations</CardTitle>
          <CardDescription>AI-powered insights based on usage patterns</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <h4 className="font-semibold text-blue-900">Peak Usage Hours</h4>
              <p className="text-sm text-blue-700 mt-1">
                Most activity occurs between 10 AM - 4 PM. Consider scheduling maintenance outside these hours.
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
              <h4 className="font-semibold text-green-900">Feature Adoption</h4>
              <p className="text-sm text-green-700 mt-1">
                E-signatures show 92% adoption. Consider promoting template library to increase usage.
              </p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg border-l-4 border-orange-500">
              <h4 className="font-semibold text-orange-900">Mobile Experience</h4>
              <p className="text-sm text-orange-700 mt-1">
                28% mobile usage suggests optimizing mobile interface could increase engagement.
              </p>
            </div>
          </div>
          
          <div className="flex gap-2 mt-6">
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export Usage Report
            </Button>
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Set Usage Alerts
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};