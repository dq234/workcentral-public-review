
import React, { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  BarChart,
  Bar
} from 'recharts';
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Activity, Users, DollarSign } from 'lucide-react';
import { PerformanceMetric, AnalyticsFilters } from '@/types/analytics';
import { format, parseISO } from 'date-fns';

interface PerformanceMetricsProps {
  metrics: PerformanceMetric[];
  filters: AnalyticsFilters;
}

const PerformanceMetrics: React.FC<PerformanceMetricsProps> = ({
  metrics,
  filters
}) => {
  // Process metrics for charts
  const chartData = useMemo(() => {
    const grouped = metrics.reduce((acc, metric) => {
      const date = format(parseISO(metric.recorded_at), 'MMM dd');
      
      if (!acc[date]) {
        acc[date] = { date };
      }
      
      if (metric.metric_type === 'revenue') {
        acc[date].revenue = (acc[date].revenue || 0) + metric.value;
      } else if (metric.metric_type === 'user_activity') {
        acc[date].users = (acc[date].users || 0) + 1;
      } else if (metric.metric_type === 'performance') {
        acc[date].performance = metric.value;
      } else if (metric.metric_type === 'service_usage') {
        acc[date].services = (acc[date].services || 0) + 1;
      }
      
      return acc;
    }, {} as Record<string, any>);
    
    return Object.values(grouped).slice(-30); // Last 30 data points
  }, [metrics]);

  // Calculate summary statistics
  const summaryStats = useMemo(() => {
    const revenueMetrics = metrics.filter(m => m.metric_type === 'revenue');
    const userMetrics = metrics.filter(m => m.metric_type === 'user_activity');
    const performanceMetrics = metrics.filter(m => m.metric_type === 'performance');
    const serviceMetrics = metrics.filter(m => m.metric_type === 'service_usage');

    return {
      totalRevenue: revenueMetrics.reduce((sum, m) => sum + m.value, 0),
      activeUsers: new Set(userMetrics.map(m => m.metadata?.user_id)).size,
      avgPerformance: performanceMetrics.length > 0 
        ? performanceMetrics.reduce((sum, m) => sum + m.value, 0) / performanceMetrics.length
        : 0,
      totalServices: new Set(serviceMetrics.map(m => m.metric_name)).size
    };
  }, [metrics]);

  // Calculate trends (comparison with previous period)
  const trends = useMemo(() => {
    const now = new Date();
    const currentPeriodStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const previousPeriodStart = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    
    const currentMetrics = metrics.filter(m => 
      parseISO(m.recorded_at) >= currentPeriodStart
    );
    const previousMetrics = metrics.filter(m => 
      parseISO(m.recorded_at) >= previousPeriodStart && 
      parseISO(m.recorded_at) < currentPeriodStart
    );

    const currentRevenue = currentMetrics
      .filter(m => m.metric_type === 'revenue')
      .reduce((sum, m) => sum + m.value, 0);
    
    const previousRevenue = previousMetrics
      .filter(m => m.metric_type === 'revenue')
      .reduce((sum, m) => sum + m.value, 0);

    const revenueTrend = previousRevenue > 0 
      ? ((currentRevenue - previousRevenue) / previousRevenue) * 100
      : 0;

    return {
      revenue: revenueTrend
    };
  }, [metrics]);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-500" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-xl font-bold">${summaryStats.totalRevenue.toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-1">
                  {trends.revenue >= 0 ? (
                    <TrendingUp className="h-3 w-3 text-green-500" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-red-500" />
                  )}
                  <span className={`text-xs ${trends.revenue >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {Math.abs(trends.revenue).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Active Users</p>
                <p className="text-xl font-bold">{summaryStats.activeUsers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Avg Performance</p>
                <p className="text-xl font-bold">{summaryStats.avgPerformance.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Services</p>
                <p className="text-xl font-bold">{summaryStats.totalServices}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
            <CardDescription>Daily revenue over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: any) => [`$${value?.toLocaleString()}`, 'Revenue']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    dot={{ fill: '#10b981' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>User Activity</CardTitle>
            <CardDescription>Daily active users</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: any) => [value, 'Active Users']}
                  />
                  <Bar dataKey="users" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Metrics Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Metrics</CardTitle>
          <CardDescription>Latest performance data points</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {metrics.slice(0, 10).map((metric) => (
              <div key={metric.id} className="flex items-center justify-between py-2 border-b">
                <div className="flex items-center gap-3">
                  <Badge variant="outline">{metric.metric_type}</Badge>
                  <span className="font-medium">{metric.metric_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm">
                    {metric.metric_type === 'revenue' ? '$' : ''}
                    {metric.value.toLocaleString()}
                    {metric.metric_type === 'performance' ? '%' : ''}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {format(parseISO(metric.recorded_at), 'MMM dd, HH:mm')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PerformanceMetrics;
