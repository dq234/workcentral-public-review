import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip
} from 'recharts';
import { 
  Users, 
  Shield, 
  Activity, 
  Calendar,
  TrendingUp,
  Star
} from 'lucide-react';

interface UserSegmentationProps {
  data: {
    byRole: Array<{ role: string; count: number; percentage: number }>;
    byActivity: Array<{ segment: string; count: number; avgSessions: number }>;
    byTenure: Array<{ tenure: string; count: number; retention: number }>;
  };
}

const ROLE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];
const ACTIVITY_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];
const TENURE_COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f97316'];

export const UserSegmentationAnalysis: React.FC<UserSegmentationProps> = ({ data }) => {
  const totalUsers = data.byRole.reduce((sum, role) => sum + role.count, 0);
  const mostActiveSegment = data.byActivity.reduce((prev, current) => 
    prev.avgSessions > current.avgSessions ? prev : current
  );
  const highestRetentionSegment = data.byTenure.reduce((prev, current) => 
    prev.retention > current.retention ? prev : current
  );

  return (
    <div className="space-y-6">
      {/* Segmentation Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{totalUsers}</div>
                <div className="text-sm text-muted-foreground">Total Users</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-50 rounded-lg">
                <Activity className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{mostActiveSegment.avgSessions}</div>
                <div className="text-sm text-muted-foreground">Top Avg Sessions</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-50 rounded-lg">
                <Star className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{highestRetentionSegment.retention.toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">Best Retention</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Role Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-600" />
              User Distribution by Role
            </CardTitle>
            <CardDescription>
              Breakdown of users by their assigned roles
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={data.byRole}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                    label={({ role, percentage }) => `${role}: ${percentage}%`}
                  >
                    {data.byRole.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={ROLE_COLORS[index % ROLE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [`${value} users`, 'Count']} />
                </PieChart>
              </ResponsiveContainer>

              <div className="space-y-2">
                {data.byRole.map((role, index) => (
                  <div key={role.role} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: ROLE_COLORS[index % ROLE_COLORS.length] }}
                      />
                      <span className="text-sm font-medium capitalize">{role.role}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {role.percentage}%
                      </Badge>
                      <span className="text-sm font-bold">{role.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Activity Segmentation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-green-600" />
              Activity-Based Segmentation
            </CardTitle>
            <CardDescription>
              Users grouped by their activity levels
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.byActivity.map((segment, index) => {
                const totalActivityUsers = data.byActivity.reduce((sum, s) => sum + s.count, 0);
                const percentage = totalActivityUsers > 0 ? (segment.count / totalActivityUsers) * 100 : 0;
                
                return (
                  <div key={segment.segment} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: ACTIVITY_COLORS[index % ACTIVITY_COLORS.length] }}
                        />
                        <span className="text-sm font-medium">{segment.segment}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={index === 0 ? "default" : "secondary"} 
                          className="text-xs"
                        >
                          {segment.avgSessions} avg sessions
                        </Badge>
                        <span className="text-sm font-bold">{segment.count}</span>
                      </div>
                    </div>
                    <Progress 
                      value={percentage} 
                      className="h-2"
                    />
                    <div className="text-xs text-muted-foreground">
                      {percentage.toFixed(1)}% of active users
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tenure Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-purple-600" />
            User Tenure & Retention Analysis
          </CardTitle>
          <CardDescription>
            User retention rates by how long they've been with the platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Tenure Distribution Chart */}
            <div>
              <h4 className="text-sm font-medium mb-3">Distribution by Tenure</h4>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data.byTenure}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="tenure" 
                    fontSize={12}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis fontSize={12} />
                  <Tooltip 
                    formatter={(value) => [`${value} users`, 'Count']}
                  />
                  <Bar 
                    dataKey="count" 
                    fill="#8b5cf6"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Retention Breakdown */}
            <div>
              <h4 className="text-sm font-medium mb-3">Retention by Tenure</h4>
              <div className="space-y-4">
                {data.byTenure.map((tenure, index) => (
                  <div key={tenure.tenure} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: TENURE_COLORS[index % TENURE_COLORS.length] }}
                        />
                        <span className="text-sm font-medium">{tenure.tenure}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={tenure.retention >= 80 ? "default" : tenure.retention >= 60 ? "secondary" : "destructive"}
                          className="text-xs"
                        >
                          {tenure.retention.toFixed(1)}% retention
                        </Badge>
                        <span className="text-sm font-bold">{tenure.count} users</span>
                      </div>
                    </div>
                    <Progress 
                      value={tenure.retention} 
                      className="h-2"
                    />
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium">Insights</span>
                </div>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <div>• {highestRetentionSegment.tenure} shows highest retention at {highestRetentionSegment.retention.toFixed(1)}%</div>
                  <div>• {mostActiveSegment.segment.split(' ')[0]} users are most engaged with {mostActiveSegment.avgSessions} avg sessions</div>
                  <div>• Consider targeted campaigns for lower-retention segments</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};