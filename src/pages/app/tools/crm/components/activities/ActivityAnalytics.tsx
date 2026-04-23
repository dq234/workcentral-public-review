import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { 
  Phone, Calendar, CheckSquare, Mail, Activity, Target, Inbox
} from 'lucide-react';
import { useCRMActivities } from '@/hooks/crm/useCRMActivities';
import { format, subDays, startOfDay, eachDayOfInterval } from 'date-fns';

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0'];

const ActivityAnalytics: React.FC = () => {
  const { activities, isLoading } = useCRMActivities();

  // Aggregate data by date (last 14 days)
  const activityTrends = useMemo(() => {
    const days = eachDayOfInterval({ start: subDays(new Date(), 13), end: new Date() });
    return days.map(day => {
      const dayStr = format(day, 'yyyy-MM-dd');
      const dayActivities = activities.filter(a => {
        const d = a.created_at ? format(new Date(a.created_at), 'yyyy-MM-dd') : '';
        return d === dayStr;
      });
      return {
        date: format(day, 'MMM d'),
        calls: dayActivities.filter(a => a.activity_type === 'call').length,
        meetings: dayActivities.filter(a => a.activity_type === 'meeting').length,
        tasks: dayActivities.filter(a => a.activity_type === 'task').length,
        emails: dayActivities.filter(a => a.activity_type === 'email').length,
        total: dayActivities.length,
      };
    });
  }, [activities]);

  // Activity breakdown by type
  const activityBreakdown = useMemo(() => {
    const types = ['call', 'meeting', 'task', 'email', 'note'];
    return types.map((type, i) => {
      const items = activities.filter(a => a.activity_type === type);
      const completed = items.filter(a => a.completed_at).length;
      return {
        type: type.charAt(0).toUpperCase() + type.slice(1) + 's',
        count: items.length,
        completed,
        completionRate: items.length > 0 ? (completed / items.length) * 100 : 0,
        color: COLORS[i % COLORS.length],
      };
    }).filter(b => b.count > 0);
  }, [activities]);

  // Overall metrics
  const totalActivities = activities.length;
  const completedCount = activities.filter(a => a.completed_at).length;
  const avgCompletionRate = totalActivities > 0 ? (completedCount / totalActivities) * 100 : 0;
  const callCount = activities.filter(a => a.activity_type === 'call').length;
  const meetingCount = activities.filter(a => a.activity_type === 'meeting').length;
  const taskCount = activities.filter(a => a.activity_type === 'task').length;

  if (isLoading) {
    return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>;
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-16">
        <Inbox className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-xl font-semibold mb-2">No Activity Data</h3>
        <p className="text-muted-foreground">Start logging activities to see analytics and trends here</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Total Activities</p><p className="text-2xl font-bold">{totalActivities}</p></div><Activity className="h-8 w-8 text-primary" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Calls</p><p className="text-2xl font-bold">{callCount}</p></div><Phone className="h-8 w-8 text-blue-600" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Meetings</p><p className="text-2xl font-bold">{meetingCount}</p></div><Calendar className="h-8 w-8 text-green-600" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Tasks</p><p className="text-2xl font-bold">{taskCount}</p></div><CheckSquare className="h-8 w-8 text-orange-600" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Completion Rate</p><p className="text-2xl font-bold">{avgCompletionRate.toFixed(1)}%</p></div><Target className="h-8 w-8 text-purple-600" /></div></CardContent></Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Activity Trends (14 days)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={activityTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="total" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Activity Distribution</CardTitle></CardHeader>
          <CardContent>
            {activityBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={activityBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ type, count, percent }) => `${type}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {activityBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-muted-foreground py-8">No data available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Completion Rates by Type */}
      <Card>
        <CardHeader><CardTitle>Completion Rates by Activity Type</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activityBreakdown.map((activity) => (
              <div key={activity.type} className="flex items-center justify-between p-4 rounded-lg bg-accent/50">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: activity.color }} />
                  <div>
                    <h4 className="font-medium">{activity.type}</h4>
                    <p className="text-sm text-muted-foreground">{activity.completed} of {activity.count} completed</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">{activity.completionRate.toFixed(1)}%</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ActivityAnalytics;
