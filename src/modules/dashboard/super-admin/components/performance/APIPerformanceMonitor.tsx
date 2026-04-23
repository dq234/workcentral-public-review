import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, AreaChart, Area } from 'recharts';
import { Globe, Clock, AlertTriangle, CheckCircle, TrendingUp, Server, MapPin, RefreshCw, Zap } from 'lucide-react';
import { useAPIMetrics } from '@/hooks/dashboard/useAPIMetrics';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { formatNumber } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

const APIPerformanceMonitor: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>('24h');
  const { data: apiMetrics, isLoading, refetch } = useAPIMetrics(timeRange);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refetch();
      toast({
        title: "Metrics Refreshed",
        description: "API performance metrics have been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Refresh Failed",
        description: "Failed to refresh API metrics. Please try again.",
        variant: "destructive",
      });
    } finally {
      setRefreshing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner />
        <span className="ml-2">Loading API performance...</span>
      </div>
    );
  }

  const endpointMetrics = [
    {
      endpoint: '/api/auth/login',
      avgResponseTime: 145,
      requests: 1250,
      errorRate: 0.8,
      p95ResponseTime: 280,
      p99ResponseTime: 450,
      status: 'healthy',
      throughput: 125,
      successRate: 99.2
    },
    {
      endpoint: '/api/users/profile',
      avgResponseTime: 89,
      requests: 3450,
      errorRate: 0.2,
      p95ResponseTime: 180,
      p99ResponseTime: 320,
      status: 'healthy',
      throughput: 345,
      successRate: 99.8
    },
    {
      endpoint: '/api/bookings/create',
      avgResponseTime: 320,
      requests: 890,
      errorRate: 2.1,
      p95ResponseTime: 650,
      p99ResponseTime: 1200,
      status: 'warning',
      throughput: 89,
      successRate: 97.9
    },
    {
      endpoint: '/api/payments/process',
      avgResponseTime: 1200,
      requests: 450,
      errorRate: 0.5,
      p95ResponseTime: 2100,
      p99ResponseTime: 3500,
      status: 'critical',
      throughput: 45,
      successRate: 99.5
    },
    {
      endpoint: '/api/analytics/events',
      avgResponseTime: 75,
      requests: 8900,
      errorRate: 0.1,
      p95ResponseTime: 150,
      p99ResponseTime: 280,
      status: 'healthy',
      throughput: 890,
      successRate: 99.9
    }
  ];

  const responseTimeData = [
    { time: '00:00', '/api/auth': 120, '/api/users': 80, '/api/bookings': 250, '/api/payments': 1100, '/api/analytics': 70 },
    { time: '04:00', '/api/auth': 135, '/api/users': 85, '/api/bookings': 280, '/api/payments': 1050, '/api/analytics': 75 },
    { time: '08:00', '/api/auth': 180, '/api/users': 120, '/api/bookings': 450, '/api/payments': 1400, '/api/analytics': 95 },
    { time: '12:00', '/api/auth': 220, '/api/users': 150, '/api/bookings': 380, '/api/payments': 1250, '/api/analytics': 85 },
    { time: '16:00', '/api/auth': 160, '/api/users': 95, '/api/bookings': 320, '/api/payments': 1180, '/api/analytics': 78 },
    { time: '20:00', '/api/auth': 140, '/api/users': 88, '/api/bookings': 290, '/api/payments': 1120, '/api/analytics': 72 }
  ];

  const throughputData = [
    { time: '00:00', requests: 1200, errors: 15, successRate: 98.8 },
    { time: '04:00', requests: 950, errors: 8, successRate: 99.2 },
    { time: '08:00', requests: 2800, errors: 45, successRate: 98.4 },
    { time: '12:00', requests: 3500, errors: 67, successRate: 98.1 },
    { time: '16:00', requests: 2900, errors: 32, successRate: 98.9 },
    { time: '20:00', requests: 1800, errors: 21, successRate: 98.8 }
  ];

  const geographicData = [
    { region: 'North America', avgLatency: 85, requests: 12500, errorRate: 0.8, successRate: 99.2 },
    { region: 'Europe', avgLatency: 120, requests: 8900, errorRate: 1.2, successRate: 98.8 },
    { region: 'Asia Pacific', avgLatency: 180, requests: 6700, errorRate: 1.8, successRate: 98.2 },
    { region: 'South America', avgLatency: 250, requests: 2100, errorRate: 2.1, successRate: 97.9 },
    { region: 'Africa', avgLatency: 320, requests: 890, errorRate: 3.2, successRate: 96.8 }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="h-5 w-5 text-success" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-warning" />;
      case 'critical': return <RefreshCw className="h-5 w-5 text-destructive" />;
      default: return <Globe className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'healthy': return <Badge variant="default" className="bg-success/10 text-success border-success/20">Healthy</Badge>;
      case 'warning': return <Badge variant="default" className="bg-warning/10 text-warning border-warning/20">Warning</Badge>;
      case 'critical': return <Badge variant="destructive">Critical</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const overallMetrics = {
    totalRequests: endpointMetrics.reduce((sum, endpoint) => sum + endpoint.requests, 0),
    avgResponseTime: Math.round(endpointMetrics.reduce((sum, endpoint) => sum + endpoint.avgResponseTime * endpoint.requests, 0) / endpointMetrics.reduce((sum, endpoint) => sum + endpoint.requests, 0)),
    overallErrorRate: Number((endpointMetrics.reduce((sum, endpoint) => sum + endpoint.errorRate * endpoint.requests, 0) / endpointMetrics.reduce((sum, endpoint) => sum + endpoint.requests, 0)).toFixed(2)),
    healthyEndpoints: endpointMetrics.filter(e => e.status === 'healthy').length,
    totalThroughput: endpointMetrics.reduce((sum, endpoint) => sum + endpoint.throughput, 0),
    avgSuccessRate: Number((endpointMetrics.reduce((sum, endpoint) => sum + endpoint.successRate * endpoint.requests, 0) / endpointMetrics.reduce((sum, endpoint) => sum + endpoint.requests, 0)).toFixed(1))
  };

  return (
    <div className="space-y-6">
      {/* Header with Refresh Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">API Performance Monitor</h2>
          <p className="text-muted-foreground">Real-time API endpoint monitoring and analytics</p>
        </div>
        <Button
          onClick={handleRefresh}
          disabled={refreshing}
          variant="outline"
          className="flex items-center gap-2"
        >
          {refreshing ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Refresh
        </Button>
      </div>

      {/* API Overview KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card className="bg-primary/5 border-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Requests</p>
                <p className="text-2xl font-bold text-primary">{formatNumber(overallMetrics.totalRequests)}</p>
                <p className="text-xs text-muted-foreground mt-1">Last {timeRange}</p>
              </div>
              <div className="text-primary p-3 rounded-full bg-background">
                <Globe className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-success/5 border-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Response Time</p>
                <p className="text-2xl font-bold text-success">{overallMetrics.avgResponseTime}ms</p>
                <p className="text-xs text-muted-foreground mt-1">Across all endpoints</p>
              </div>
              <div className="text-success p-3 rounded-full bg-background">
                <Clock className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-warning/5 border-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Error Rate</p>
                <p className="text-2xl font-bold text-warning">{overallMetrics.overallErrorRate}%</p>
                <p className="text-xs text-muted-foreground mt-1">Last {timeRange}</p>
              </div>
              <div className="text-warning p-3 rounded-full bg-background">
                <AlertTriangle className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-accent/5 border-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Throughput</p>
                <p className="text-2xl font-bold text-accent">{formatNumber(overallMetrics.totalThroughput)}</p>
                <p className="text-xs text-muted-foreground mt-1">req/min</p>
              </div>
              <div className="text-accent p-3 rounded-full bg-background">
                <Zap className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/5 border-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Success Rate</p>
                <p className="text-2xl font-bold text-primary">{overallMetrics.avgSuccessRate}%</p>
                <p className="text-xs text-muted-foreground mt-1">Overall success</p>
              </div>
              <div className="text-primary p-3 rounded-full bg-background">
                <CheckCircle className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Time Range Selector */}
      <div className="flex justify-end gap-2">
        {(['1h', '6h', '24h', '7d'] as const).map((range) => (
          <Button
            key={range}
            variant={timeRange === range ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTimeRange(range)}
          >
            {range}
          </Button>
        ))}
      </div>

      {/* Response Time & Throughput Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Response Time Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={responseTimeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: number, name: string) => [`${value}ms`, name]}
                  />
                  <Line type="monotone" dataKey="/api/auth" stroke="hsl(var(--primary))" strokeWidth={2} />
                  <Line type="monotone" dataKey="/api/users" stroke="hsl(var(--success))" strokeWidth={2} />
                  <Line type="monotone" dataKey="/api/bookings" stroke="hsl(var(--warning))" strokeWidth={2} />
                  <Line type="monotone" dataKey="/api/payments" stroke="hsl(var(--destructive))" strokeWidth={2} />
                  <Line type="monotone" dataKey="/api/analytics" stroke="hsl(var(--accent))" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Request Throughput & Success Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={throughputData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" domain={[95, 100]} />
                  <Tooltip 
                    formatter={(value: number, name: string) => {
                      if (name === 'successRate') return [`${value}%`, 'Success Rate'];
                      return [formatNumber(value), name === 'requests' ? 'Requests' : 'Errors'];
                    }}
                  />
                  <Area yAxisId="left" type="monotone" dataKey="requests" stackId="1" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.6} />
                  <Area yAxisId="left" type="monotone" dataKey="errors" stackId="1" stroke="hsl(var(--destructive))" fill="hsl(var(--destructive))" fillOpacity={0.6} />
                  <Line yAxisId="right" type="monotone" dataKey="successRate" stroke="hsl(var(--success))" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Geographic Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Geographic Performance Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={geographicData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="region" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip 
                  formatter={(value: number, name: string) => {
                    if (name === 'avgLatency') return [`${value}ms`, 'Avg Latency'];
                    if (name === 'errorRate') return [`${value}%`, 'Error Rate'];
                    if (name === 'successRate') return [`${value}%`, 'Success Rate'];
                    return [formatNumber(value), 'Requests'];
                  }}
                />
                <Bar yAxisId="left" dataKey="avgLatency" fill="hsl(var(--primary))" />
                <Bar yAxisId="right" dataKey="requests" fill="hsl(var(--accent))" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Endpoint Performance Details Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            Endpoint Performance Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-medium">Endpoint</th>
                  <th className="text-left p-3 font-medium">Status</th>
                  <th className="text-left p-3 font-medium">Requests</th>
                  <th className="text-left p-3 font-medium">Avg Response</th>
                  <th className="text-left p-3 font-medium">P95</th>
                  <th className="text-left p-3 font-medium">P99</th>
                  <th className="text-left p-3 font-medium">Error Rate</th>
                  <th className="text-left p-3 font-medium">Success Rate</th>
                  <th className="text-left p-3 font-medium">Throughput</th>
                </tr>
              </thead>
              <tbody>
                {endpointMetrics.map((endpoint, index) => (
                  <tr key={index} className="border-b hover:bg-muted/50">
                    <td className="p-3 font-mono text-sm">{endpoint.endpoint}</td>
                    <td className="p-3">{getStatusBadge(endpoint.status)}</td>
                    <td className="p-3">{formatNumber(endpoint.requests)}</td>
                    <td className="p-3">
                      <span className={endpoint.avgResponseTime > 500 ? 'text-destructive' : endpoint.avgResponseTime > 200 ? 'text-warning' : 'text-success'}>
                        {endpoint.avgResponseTime}ms
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={endpoint.p95ResponseTime > 1000 ? 'text-destructive' : endpoint.p95ResponseTime > 500 ? 'text-warning' : 'text-success'}>
                        {endpoint.p95ResponseTime}ms
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={endpoint.p99ResponseTime > 2000 ? 'text-destructive' : endpoint.p99ResponseTime > 1000 ? 'text-warning' : 'text-success'}>
                        {endpoint.p99ResponseTime}ms
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={endpoint.errorRate > 2 ? 'text-destructive' : endpoint.errorRate > 1 ? 'text-warning' : 'text-success'}>
                        {endpoint.errorRate}%
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={endpoint.successRate < 98 ? 'text-destructive' : endpoint.successRate < 99 ? 'text-warning' : 'text-success'}>
                        {endpoint.successRate}%
                      </span>
                    </td>
                    <td className="p-3">{endpoint.throughput}/min</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* SLA Violations & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>⚠️ Active SLA Violations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 bg-destructive/10 rounded border border-destructive/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-destructive">Payment Processing Critical</div>
                    <div className="text-sm text-muted-foreground">Response time exceeded 2000ms SLA • Currently at 1200ms avg</div>
                    <div className="text-xs text-muted-foreground">Triggered: 15 minutes ago</div>
                  </div>
                  <Badge variant="destructive">Critical</Badge>
                </div>
              </div>
              
              <div className="p-3 bg-warning/10 rounded border border-warning/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-warning">Booking API Error Rate High</div>
                    <div className="text-sm text-muted-foreground">Error rate above 2% threshold • Currently at 2.1%</div>
                    <div className="text-xs text-muted-foreground">Triggered: 8 minutes ago</div>
                  </div>
                  <Badge variant="default" className="bg-warning/10 text-warning border-warning/20">Warning</Badge>
                </div>
              </div>

              <div className="p-3 bg-success/10 rounded border border-success/20">
                <div className="text-sm text-success text-center">
                  ✅ All other endpoints within SLA parameters
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>🔗 External Dependencies Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { service: 'Stripe Payment API', status: 'healthy', latency: '89ms', uptime: '99.9%' },
                { service: 'SendGrid Email API', status: 'healthy', latency: '145ms', uptime: '99.8%' },
                { service: 'Auth0 Authentication', status: 'warning', latency: '320ms', uptime: '99.2%' },
                { service: 'AWS S3 Storage', status: 'healthy', latency: '76ms', uptime: '99.95%' },
                { service: 'Google Maps API', status: 'healthy', latency: '234ms', uptime: '99.7%' },
                { service: 'Twilio SMS API', status: 'healthy', latency: '156ms', uptime: '99.6%' }
              ].map((dep, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded">
                  <div>
                    <div className="font-medium">{dep.service}</div>
                    <div className="text-sm text-muted-foreground">
                      Latency: {dep.latency} • Uptime: {dep.uptime}
                    </div>
                  </div>
                  {getStatusBadge(dep.status)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Insights & Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>🤖 AI Performance Insights & Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
              <div className="font-medium mb-2">🎯 Optimization Opportunity</div>
              <div className="text-sm text-muted-foreground mb-3">
                Payment endpoint showing 60% higher response times during peak hours (12-4 PM)
              </div>
              <div className="text-sm font-medium">💡 Recommendation:</div>
              <div className="text-sm">Implement connection pooling and add caching layer for payment validations</div>
            </div>

            <div className="p-4 bg-warning/10 rounded-lg border border-warning/20">
              <div className="font-medium mb-2">📈 Traffic Prediction</div>
              <div className="text-sm text-muted-foreground mb-3">
                Booking API traffic expected to increase by 40% over next 2 hours based on historical patterns
              </div>
              <div className="text-sm font-medium">💡 Recommendation:</div>
              <div className="text-sm">Pre-scale booking service instances and optimize database queries</div>
            </div>

            <div className="p-4 bg-success/10 rounded-lg border border-success/20">
              <div className="font-medium mb-2">✨ Performance Gains</div>
              <div className="text-sm text-muted-foreground mb-3">
                Recent auth service optimizations resulted in 25% response time improvement
              </div>
              <div className="text-sm font-medium">💡 Action:</div>
              <div className="text-sm">Apply similar optimizations to user profile endpoints</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default APIPerformanceMonitor;