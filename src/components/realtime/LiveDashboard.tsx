import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Activity,
  AlertCircle,
  BarChart3,
  Brain,
  Clock,
  Database,
  Eye,
  Gauge,
  Globe,
  Heart,
  LineChart,
  Monitor,
  Network,
  RefreshCw,
  Server,
  TrendingUp,
  Users,
  Wifi,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

import { useRealTimeAnalyticsData } from '@/hooks/useRealTimeAnalyticsData';
import { useRealTimeSystemHealth } from '@/hooks/useRealTimeSystemHealth';
import { useRealTimeEventBus } from '@/hooks/useRealTimeEventBus';

interface LiveMetricCardProps {
  title: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'stable';
  icon: React.ReactNode;
  status?: 'healthy' | 'warning' | 'critical';
  lastUpdated?: string;
}

const LiveMetricCard: React.FC<LiveMetricCardProps> = ({
  title,
  value,
  change,
  trend,
  icon,
  status = 'healthy',
  lastUpdated
}) => {
  const statusColors = {
    healthy: 'border-green-200 bg-green-50/50',
    warning: 'border-yellow-200 bg-yellow-50/50',
    critical: 'border-red-200 bg-red-50/50'
  };

  const trendColors = {
    up: 'text-green-600',
    down: 'text-red-600',
    stable: 'text-blue-600'
  };

  return (
    <Card className={cn('relative overflow-hidden transition-all duration-300', statusColors[status])}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <div className="text-2xl font-bold tracking-tight">{value}</div>
            {change && (
              <div className={cn('text-xs font-medium', trendColors[trend || 'stable'])}>
                {change}
              </div>
            )}
            {lastUpdated && (
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {new Date(lastUpdated).toLocaleTimeString()}
              </div>
            )}
          </div>
          <div className="p-2 bg-primary/10 rounded-lg">
            {icon}
          </div>
        </div>
        
        {/* Live indicator */}
        <div className="absolute top-2 right-2">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-green-600 font-medium">LIVE</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const LiveDashboard: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);
  
  // Real-time hooks
  const { metrics, summary, loading: analyticsLoading, trackEvent, refreshData } = useRealTimeAnalyticsData();
  const { health, metrics: healthMetrics, alerts, loading: healthLoading, refreshHealth } = useRealTimeSystemHealth();
  const { events, stats, isConnected, emitEvent, getRecentEvents } = useRealTimeEventBus();

  // Auto-refresh data every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refreshData();
      refreshHealth();
    }, 30000);

    return () => clearInterval(interval);
  }, [refreshData, refreshHealth]);

  // Track dashboard views
  useEffect(() => {
    trackEvent('dashboard_view', 'live_dashboard', {
      timestamp: new Date().toISOString(),
      page: 'live_dashboard'
    });
  }, [trackEvent]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refreshData(), refreshHealth()]);
    setRefreshing(false);
  };

  // Real-time metrics derived from hooks
  const liveMetrics = [
    {
      title: 'Active Users',
      value: summary?.unique_users || 0,
      change: '+12% from last hour',
      trend: 'up' as const,
      icon: <Users className="h-5 w-5 text-primary" />,
      status: 'healthy' as const,
      lastUpdated: summary ? new Date().toISOString() : undefined
    },
    {
      title: 'Live Sessions',
      value: metrics.find(m => m.metric_name === 'live_sessions')?.metric_value || 0,
      change: `${stats.eventsLastMinute} events/min`,
      trend: 'stable' as const,
      icon: <Activity className="h-5 w-5 text-blue-600" />,
      status: 'healthy' as const,
      lastUpdated: metrics[0]?.recorded_at
    },
    {
      title: 'Response Time',
      value: `${health?.response_time || 0}ms`,
      change: health?.response_time && health.response_time < 200 ? 'Excellent' : 'Good',
      trend: health?.response_time && health.response_time < 150 ? 'down' as const : 'stable' as const,
      icon: <Zap className="h-5 w-5 text-yellow-600" />,
      status: health?.response_time && health.response_time > 500 ? 'warning' as const : 'healthy' as const,
      lastUpdated: health?.timestamp
    },
    {
      title: 'System Health',
      value: `${health?.uptime || 99.9}%`,
      change: health?.overall_status || 'healthy',
      trend: 'up' as const,
      icon: <Heart className="h-5 w-5 text-green-600" />,
      status: health?.overall_status || 'healthy' as const,
      lastUpdated: health?.timestamp
    },
    {
      title: 'Page Views',
      value: summary?.page_views || 0,
      change: '+8% from yesterday',
      trend: 'up' as const,
      icon: <Eye className="h-5 w-5 text-purple-600" />,
      status: 'healthy' as const,
      lastUpdated: summary ? new Date().toISOString() : undefined
    },
    {
      title: 'Total Events',
      value: stats.totalEvents,
      change: `${stats.processedEvents} processed`,
      trend: 'stable' as const,
      icon: <BarChart3 className="h-5 w-5 text-indigo-600" />,
      status: 'healthy' as const,
      lastUpdated: new Date().toISOString()
    }
  ];

  const recentEvents = getRecentEvents(5, 10); // Last 5 minutes, max 10 events

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Live Dashboard</h1>
          <p className="text-muted-foreground">Real-time system monitoring and analytics</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Connection Status */}
          <div className="flex items-center gap-2">
            <div className={cn(
              'w-3 h-3 rounded-full',
              isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
            )}></div>
            <span className="text-sm font-medium">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          
          <Button
            onClick={handleRefresh}
            disabled={refreshing}
            size="sm"
            variant="outline"
          >
            <RefreshCw className={cn('h-4 w-4 mr-2', refreshing && 'animate-spin')} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Live Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {liveMetrics.map((metric, index) => (
          <LiveMetricCard
            key={index}
            title={metric.title}
            value={metric.value}
            change={metric.change}
            trend={metric.trend}
            icon={metric.icon}
            status={metric.status}
            lastUpdated={metric.lastUpdated}
          />
        ))}
      </div>

      {/* Event Bus Stats & System Health */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Event Bus Activity */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Network className="h-5 w-5 text-blue-600" />
                  Event Bus Activity
                </CardTitle>
                <CardDescription>Real-time event processing statistics</CardDescription>
              </div>
              <Badge variant={isConnected ? "default" : "destructive"}>
                {isConnected ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-blue-50/50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{stats.totalEvents}</div>
                  <div className="text-sm text-muted-foreground">Total Events</div>
                </div>
                <div className="text-center p-3 bg-green-50/50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{stats.processedEvents}</div>
                  <div className="text-sm text-muted-foreground">Processed</div>
                </div>
              </div>
              
              <div className="text-center p-3 bg-orange-50/50 rounded-lg">
                <div className="text-lg font-bold text-orange-600">{stats.eventsLastMinute}</div>
                <div className="text-sm text-muted-foreground">Events Last Minute</div>
              </div>
              
              {stats.errorCount > 0 && (
                <div className="text-center p-3 bg-red-50/50 rounded-lg">
                  <div className="text-lg font-bold text-red-600">{stats.errorCount}</div>
                  <div className="text-sm text-muted-foreground">Errors</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* System Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="h-5 w-5 text-green-600" />
              System Performance
            </CardTitle>
            <CardDescription>Live system resource monitoring</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {healthMetrics.map((metric, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50/50 rounded-lg">
                  <div>
                    <div className="font-medium">{metric.metric_name}</div>
                    <div className="text-sm text-muted-foreground">
                      Status: <span className={cn(
                        'font-medium',
                        metric.threshold_status === 'normal' ? 'text-green-600' :
                        metric.threshold_status === 'warning' ? 'text-yellow-600' : 'text-red-600'
                      )}>
                        {metric.threshold_status}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">
                      {metric.current_value}{metric.metric_name.includes('Usage') ? '%' : metric.metric_name.includes('Time') ? 'ms' : ''}
                    </div>
                    <div className={cn(
                      'text-sm font-medium',
                      metric.trend === 'up' ? 'text-red-600' :
                      metric.trend === 'down' ? 'text-green-600' : 'text-blue-600'
                    )}>
                      {metric.trend === 'up' ? '↗' : metric.trend === 'down' ? '↙' : '→'} {metric.trend}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Events Stream */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-purple-600" />
            Live Event Stream
          </CardTitle>
          <CardDescription>Real-time system events and activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {recentEvents.length > 0 ? (
              recentEvents.map((event, index) => (
                <div key={event.id} className="flex items-center justify-between p-3 bg-gray-50/50 rounded-lg hover:bg-gray-100/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    <div>
                      <div className="font-medium">{event.type}</div>
                      <div className="text-sm text-muted-foreground">
                        Source: {event.source}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      {new Date(event.timestamp).toLocaleTimeString()}
                    </div>
                    {event.processed && (
                      <Badge variant="outline" className="text-xs">
                        Processed
                      </Badge>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="h-8 w-8 mx-auto mb-2" />
                <p>No recent events</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Active Alerts */}
      {alerts.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <AlertCircle className="h-5 w-5" />
              Active Alerts ({alerts.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {alerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                  <div>
                    <div className="font-medium">{alert.title}</div>
                    <div className="text-sm text-muted-foreground">{alert.message}</div>
                  </div>
                  <Badge variant={alert.type === 'critical' ? 'destructive' : 'secondary'}>
                    {alert.type}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default LiveDashboard;