import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Activity, 
  Clock, 
  MousePointer, 
  Eye,
  TrendingUp
} from 'lucide-react';

interface UserActivityProps {
  data: {
    dailyActiveUsers: Array<{ date: string; users: number }>;
    hourlyActivity: Array<{ hour: number; activity: number }>;
    featureUsage: Array<{ feature: string; usage: number; uniqueUsers: number }>;
    pageViews: Array<{ page: string; views: number; uniqueUsers: number }>;
  };
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#84cc16', '#f97316'];

export const UserActivityCharts: React.FC<UserActivityProps> = ({ data }) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('daily');

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatHour = (hour: number) => {
    if (hour === 0) return '12 AM';
    if (hour === 12) return '12 PM';
    if (hour < 12) return `${hour} AM`;
    return `${hour - 12} PM`;
  };

  const maxActivity = Math.max(...data.hourlyActivity.map(h => h.activity));
  const avgActivity = data.hourlyActivity.reduce((sum, h) => sum + h.activity, 0) / 24;

  return (
    <div className="space-y-6">
      {/* Daily Active Users Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-600" />
            Daily Active Users Trend
          </CardTitle>
          <CardDescription>
            User activity patterns over time
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data.dailyActiveUsers}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tickFormatter={formatDate}
                fontSize={12}
              />
              <YAxis fontSize={12} />
              <Tooltip 
                labelFormatter={(date) => `Date: ${formatDate(date)}`}
                formatter={(value) => [`${value} users`, 'Active Users']}
              />
              <Area 
                type="monotone" 
                dataKey="users" 
                stroke="#3b82f6" 
                fill="#3b82f6" 
                fillOpacity={0.6} 
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Activity Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hourly Activity Pattern */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-purple-600" />
              Hourly Activity Pattern
            </CardTitle>
            <CardDescription>
              User activity distribution throughout the day
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data.hourlyActivity}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="hour" 
                    tickFormatter={formatHour}
                    fontSize={10}
                  />
                  <YAxis fontSize={10} />
                  <Tooltip 
                    labelFormatter={(hour) => `Time: ${formatHour(hour)}`}
                    formatter={(value) => [`${value} events`, 'Activity']}
                  />
                  <Bar 
                    dataKey="activity" 
                    fill="#8b5cf6"
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <div className="text-muted-foreground">Peak Activity</div>
                  <div className="font-semibold">
                    {formatHour(data.hourlyActivity.find(h => h.activity === maxActivity)?.hour || 0)}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-muted-foreground">Avg/Hour</div>
                  <div className="font-semibold">{Math.round(avgActivity)} events</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Feature Usage */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MousePointer className="h-5 w-5 text-green-600" />
              Top Features Used
            </CardTitle>
            <CardDescription>
              Most popular features by usage
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.featureUsage.slice(0, 8).map((feature, index) => {
                const maxUsage = Math.max(...data.featureUsage.map(f => f.usage));
                const percentage = (feature.usage / maxUsage) * 100;
                
                return (
                  <div key={feature.feature} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="font-medium">{feature.feature}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {feature.uniqueUsers} users
                        </Badge>
                        <span className="font-bold">{feature.usage}</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full transition-all duration-300"
                        style={{ 
                          width: `${percentage}%`,
                          backgroundColor: COLORS[index % COLORS.length]
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Page Views Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-orange-600" />
            Top Pages by Views
          </CardTitle>
          <CardDescription>
            Most visited pages and unique visitors
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
            <TabsList className="mb-4">
              <TabsTrigger value="daily">Table View</TabsTrigger>
              <TabsTrigger value="chart">Chart View</TabsTrigger>
            </TabsList>
            
            <TabsContent value="daily" className="space-y-0">
              <div className="space-y-3">
                {data.pageViews.map((page, index) => {
                  const maxViews = Math.max(...data.pageViews.map(p => p.views));
                  const percentage = (page.views / maxViews) * 100;
                  
                  return (
                    <div key={page.page} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="text-sm font-medium text-blue-600">
                            #{index + 1}
                          </div>
                          <div className="font-medium truncate max-w-md">
                            {page.page}
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <div className="text-center">
                            <div className="font-bold">{page.views.toLocaleString()}</div>
                            <div className="text-xs text-muted-foreground">Views</div>
                          </div>
                          <div className="text-center">
                            <div className="font-bold">{page.uniqueUsers.toLocaleString()}</div>
                            <div className="text-xs text-muted-foreground">Users</div>
                          </div>
                          <div className="text-center">
                            <div className="font-bold">
                              {page.uniqueUsers > 0 ? (page.views / page.uniqueUsers).toFixed(1) : '0'}
                            </div>
                            <div className="text-xs text-muted-foreground">Views/User</div>
                          </div>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </TabsContent>
            
            <TabsContent value="chart" className="space-y-0">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.pageViews.slice(0, 10)} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" fontSize={12} />
                  <YAxis 
                    type="category" 
                    dataKey="page" 
                    fontSize={10}
                    width={120}
                    tickFormatter={(value) => 
                      value.length > 15 ? `${value.substring(0, 15)}...` : value
                    }
                  />
                  <Tooltip 
                    formatter={(value, name) => [
                      `${value} ${name === 'views' ? 'views' : 'unique users'}`, 
                      name === 'views' ? 'Page Views' : 'Unique Users'
                    ]}
                  />
                  <Bar dataKey="views" fill="#f97316" />
                  <Bar dataKey="uniqueUsers" fill="#06b6d4" />
                </BarChart>
              </ResponsiveContainer>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};