import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRealtimeAnalytics } from "@/hooks/analytics/useRealtimeAnalytics";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { 
  Activity, 
  Users, 
  Eye, 
  Target,
  Clock,
  AlertTriangle,
  Wifi,
  WifiOff,
  RefreshCw,
  Zap
} from 'lucide-react';

interface MetricHistory {
  timestamp: string;
  activeUsers: number;
  pageViews: number;
  conversions: number;
  responseTime: number;
  errorRate: number;
  systemLoad: number;
}

export const RealtimeAnalyticsDashboard: React.FC = () => {
  const { 
    metrics, 
    isConnected, 
    connectionStatus, 
    events, 
    trackEvent, 
    reconnect 
  } = useRealtimeAnalytics();

  const [metricsHistory, setMetricsHistory] = useState<MetricHistory[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  // Update metrics history when new metrics arrive
  useEffect(() => {
    if (metrics) {
      setMetricsHistory(prev => {
        const newHistory = [...prev, metrics];
        // Keep only last 50 data points for performance
        return newHistory.slice(-50);
      });
      setLastUpdate(new Date());
    }
  }, [metrics]);

  // Track page view on component mount
  useEffect(() => {
    trackEvent('page_view', {
      page: '/app/analytics',
      component: 'RealtimeAnalyticsDashboard'
    });
  }, [trackEvent]);

  const getConnectionColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'text-green-600 bg-green-50 border-green-200';
      case 'connecting': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'error': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getConnectionIcon = () => {
    switch (connectionStatus) {
      case 'connected': return <Wifi className="h-4 w-4" />;
      case 'connecting': return <RefreshCw className="h-4 w-4 animate-spin" />;
      default: return <WifiOff className="h-4 w-4" />;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const realTimeMetrics = [
    {
      title: 'Active Users',
      value: metrics?.activeUsers || 0,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      trend: metricsHistory.length > 1 ? 
        metrics?.activeUsers - metricsHistory[metricsHistory.length - 2]?.activeUsers : 0
    },
    {
      title: 'Page Views',
      value: metrics?.pageViews || 0,
      icon: Eye,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      trend: metricsHistory.length > 1 ? 
        metrics?.pageViews - metricsHistory[metricsHistory.length - 2]?.pageViews : 0
    },
    {
      title: 'Conversions',
      value: metrics?.conversions || 0,
      icon: Target,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      trend: metricsHistory.length > 1 ? 
        metrics?.conversions - metricsHistory[metricsHistory.length - 2]?.conversions : 0
    },
    {
      title: 'Response Time',
      value: `${Math.round(metrics?.responseTime || 0)}ms`,
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      trend: metricsHistory.length > 1 ? 
        Math.round((metrics?.responseTime || 0) - metricsHistory[metricsHistory.length - 2]?.responseTime) : 0
    }
  ];

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-blue-600" />
              Real-time Analytics Stream
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full border text-sm ${getConnectionColor()}`}>
                {getConnectionIcon()}
                <span className="font-medium">
                  {connectionStatus.charAt(0).toUpperCase() + connectionStatus.slice(1)}
                </span>
              </div>
              {connectionStatus === 'error' && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={reconnect}
                  className="flex items-center gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  Reconnect
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {isConnected ? 'Live data streaming active' : 'Real-time data unavailable'}
            </span>
            {lastUpdate && (
              <span>
                Last update: {lastUpdate.toLocaleTimeString()}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Real-time Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {realTimeMetrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <Card key={index} className="relative overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">
                      {metric.title}
                    </p>
                    <div className="flex items-center gap-2">
                      <p className="text-2xl font-bold">{metric.value}</p>
                      {isConnected && (
                        <div className="flex items-center">
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        </div>
                      )}
                    </div>
                    {metric.trend !== 0 && (
                      <div className={`flex items-center gap-1 text-xs ${
                        metric.trend > 0 ? 'text-green-600' : 'text-red-500'
                      }`}>
                        <span>{metric.trend > 0 ? '+' : ''}{metric.trend}</span>
                        <span className="text-muted-foreground">vs last</span>
                      </div>
                    )}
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

      {/* Real-time Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Users Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              Active Users (Live)
            </CardTitle>
            <CardDescription>
              Real-time active user count over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={metricsHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="timestamp" 
                  fontSize={12}
                  tickFormatter={formatTimestamp}
                />
                <YAxis fontSize={12} />
                <Tooltip 
                  labelFormatter={(timestamp) => `Time: ${formatTimestamp(timestamp)}`}
                  formatter={(value) => [`${value} users`, 'Active Users']}
                />
                <Line 
                  type="monotone" 
                  dataKey="activeUsers" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 3 }}
                  activeDot={{ r: 5, stroke: '#3b82f6', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Response Time Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-orange-600" />
              Response Time (Live)
            </CardTitle>
            <CardDescription>
              Real-time system response performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={metricsHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="timestamp" 
                  fontSize={12}
                  tickFormatter={formatTimestamp}
                />
                <YAxis fontSize={12} />
                <Tooltip 
                  labelFormatter={(timestamp) => `Time: ${formatTimestamp(timestamp)}`}
                  formatter={(value) => [`${value}ms`, 'Response Time']}
                />
                <Line 
                  type="monotone" 
                  dataKey="responseTime" 
                  stroke="#f97316" 
                  strokeWidth={2}
                  dot={{ fill: '#f97316', strokeWidth: 2, r: 3 }}
                  activeDot={{ r: 5, stroke: '#f97316', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Events Stream */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-green-600" />
            Live Event Stream
          </CardTitle>
          <CardDescription>
            Real-time events and user interactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {events.length > 0 ? (
              events.slice(0, 20).map((event, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <div>
                      <span className="text-sm font-medium">{event.eventType}</span>
                      {event.eventData && (
                        <span className="text-xs text-muted-foreground ml-2">
                          {JSON.stringify(event.eventData).slice(0, 50)}...
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatTimestamp(event.timestamp)}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Waiting for real-time events...</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* System Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-50 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {metrics?.errorRate ? `${metrics.errorRate.toFixed(2)}%` : '0%'}
                </div>
                <div className="text-sm text-muted-foreground">Error Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-50 rounded-lg">
                <Activity className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {metrics?.systemLoad ? `${Math.round(metrics.systemLoad)}%` : '0%'}
                </div>
                <div className="text-sm text-muted-foreground">System Load</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-50 rounded-lg">
                <Zap className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {metricsHistory.length}
                </div>
                <div className="text-sm text-muted-foreground">Data Points</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
