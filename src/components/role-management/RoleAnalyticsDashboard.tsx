import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { RoleAnalytics } from '@/hooks/useRoleManagement';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface RoleAnalyticsDashboardProps {
  analytics: RoleAnalytics | null;
  loading: boolean;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const RoleAnalyticsDashboard: React.FC<RoleAnalyticsDashboardProps> = ({
  analytics,
  loading
}) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (!analytics) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-muted-foreground">No analytics data available</p>
        </CardContent>
      </Card>
    );
  }

  const roleDistributionData = Object.entries(analytics.role_distribution || {}).map(([role, count]) => ({
    name: role.replace('_', ' ').toUpperCase(),
    value: count,
    percentage: ((count / analytics.total_users) * 100).toFixed(1)
  }));

  const assignmentTrendsData = analytics.assignment_trends?.map(trend => ({
    date: new Date(trend.date).toLocaleDateString(),
    assignments: trend.assignments
  })) || [];

  return (
    <div className="space-y-6">
      {/* Role Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Role Distribution</CardTitle>
            <CardDescription>
              Current distribution of users across roles
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {roleDistributionData.map((role, index) => (
                <div key={role.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="font-medium">{role.name}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">{role.value} users</Badge>
                    <span className="text-sm text-muted-foreground">
                      {role.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={roleDistributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name}: ${percentage}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {roleDistributionData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[index % COLORS.length]} 
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Assignment Trends</CardTitle>
            <CardDescription>
              Role assignments over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={assignmentTrendsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="assignments" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Key Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Key Metrics</CardTitle>
          <CardDescription>
            Important role management statistics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Total Users</span>
                <span className="text-lg font-bold">{analytics.total_users}</span>
              </div>
              <Progress 
                value={100} 
                className="h-2" 
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Pending Requests</span>
                <span className="text-lg font-bold">{analytics.pending_requests}</span>
              </div>
              <Progress 
                value={(analytics.pending_requests / analytics.total_users) * 100} 
                className="h-2" 
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Recent Assignments</span>
                <span className="text-lg font-bold">{analytics.recent_assignments}</span>
              </div>
              <Progress 
                value={(analytics.recent_assignments / analytics.total_users) * 100} 
                className="h-2" 
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Role Breakdown Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Role Breakdown</CardTitle>
          <CardDescription>
            Detailed view of user distribution by role
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roleDistributionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar 
                  dataKey="value" 
                  fill="#8884d8"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RoleAnalyticsDashboard;