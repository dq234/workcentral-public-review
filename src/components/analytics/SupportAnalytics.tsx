import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { HeadphonesIcon, Clock, CheckCircle, AlertTriangle } from 'lucide-react';

interface SupportAnalyticsProps {
  filters: any;
}

export const SupportAnalytics: React.FC<SupportAnalyticsProps> = ({ filters }) => {
  const ticketData = [
    { date: '2024-01-01', opened: 8, resolved: 6, escalated: 1 },
    { date: '2024-01-02', opened: 12, resolved: 10, escalated: 2 },
    { date: '2024-01-03', opened: 6, resolved: 8, escalated: 0 },
    { date: '2024-01-04', opened: 15, resolved: 12, escalated: 3 },
    { date: '2024-01-05', opened: 9, resolved: 11, escalated: 1 },
    { date: '2024-01-06', opened: 4, resolved: 6, escalated: 0 },
    { date: '2024-01-07', opened: 3, resolved: 4, escalated: 0 }
  ];

  const resolutionTimes = [
    { week: 'Week 1', avgTime: 4.2 },
    { week: 'Week 2', avgTime: 3.8 },
    { week: 'Week 3', avgTime: 3.5 },
    { week: 'Week 4', avgTime: 3.1 },
    { week: 'Week 5', avgTime: 2.9 },
    { week: 'Week 6', avgTime: 2.7 }
  ];

  const categoryBreakdown = [
    { category: 'Technical Issues', count: 45, avgResolution: '2.3h' },
    { category: 'Billing Questions', count: 32, avgResolution: '1.5h' },
    { category: 'Account Setup', count: 28, avgResolution: '3.1h' },
    { category: 'Feature Requests', count: 18, avgResolution: '5.2h' },
    { category: 'General Inquiry', count: 15, avgResolution: '0.8h' }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Tickets</p>
                <p className="text-2xl font-bold">138</p>
                <p className="text-xs text-orange-600">+40% this week</p>
              </div>
              <HeadphonesIcon className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Resolution</p>
                <p className="text-2xl font-bold">2.7h</p>
                <p className="text-xs text-green-600">-25% improvement</p>
              </div>
              <Clock className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Resolution Rate</p>
                <p className="text-2xl font-bold">94%</p>
                <p className="text-xs text-green-600">Above target</p>
              </div>
              <CheckCircle className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Escalations</p>
                <p className="text-2xl font-bold">7</p>
                <p className="text-xs text-red-600">+3 this week</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Daily Ticket Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={ticketData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { weekday: 'short' })}
                />
                <YAxis />
                <Tooltip 
                  labelFormatter={(value) => new Date(value).toLocaleDateString()}
                />
                <Bar dataKey="opened" fill="#EF4444" name="Opened" />
                <Bar dataKey="resolved" fill="#10B981" name="Resolved" />
                <Bar dataKey="escalated" fill="#F59E0B" name="Escalated" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Resolution Time Improvement</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={resolutionTimes}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="avgTime" 
                  stroke="#3B82F6" 
                  strokeWidth={3}
                  dot={{ fill: '#3B82F6' }}
                  name="Avg Resolution Time (hours)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Support Category Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {categoryBreakdown.map((category, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="font-medium text-sm">{category.category}</p>
                  <p className="text-xs text-muted-foreground">
                    Avg. resolution: {category.avgResolution}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{category.count} tickets</Badge>
                  <Badge variant={
                    category.avgResolution.includes('0.') || category.avgResolution.includes('1.') 
                      ? 'default' 
                      : category.avgResolution.includes('2.') || category.avgResolution.includes('3.')
                      ? 'secondary'
                      : 'destructive'
                  }>
                    {category.avgResolution.includes('0.') || category.avgResolution.includes('1.') ? 'Fast' :
                     category.avgResolution.includes('2.') || category.avgResolution.includes('3.') ? 'Normal' : 'Slow'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Support Insights & Recommendations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-3 rounded-lg bg-red-50 border border-red-200">
            <p className="text-sm font-medium text-red-800">Alert: Ticket Spike</p>
            <p className="text-xs text-red-600">
              40% increase in support tickets this week. Consider training your team on common issues.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-green-50 border border-green-200">
            <p className="text-sm font-medium text-green-800">Improvement</p>
            <p className="text-xs text-green-600">
              Average resolution time improved by 25% - excellent team performance!
            </p>
          </div>
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
            <p className="text-sm font-medium text-blue-800">Opportunity</p>
            <p className="text-xs text-blue-600">
              Most tickets are technical issues. Consider upgrading to premium support for faster resolution.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};