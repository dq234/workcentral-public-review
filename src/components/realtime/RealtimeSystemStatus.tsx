import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Cpu,
  Database,
  HardDrive,
  MemoryStick,
  Network,
  Server,
  Wifi,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

import { useRealTimeSystemHealth } from '@/hooks/useRealTimeSystemHealth';

const RealtimeSystemStatus: React.FC = () => {
  const { health, metrics, alerts, loading, refreshHealth, clearAlert, getHealthStatusColor } = useRealTimeSystemHealth();

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-2">Loading system status...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'normal':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case 'critical':
        return <AlertTriangle className="h-5 w-5 text-red-600" />;
      default:
        return <Activity className="h-5 w-5 text-gray-600" />;
    }
  };

  const getMetricIcon = (metricName: string) => {
    switch (metricName.toLowerCase()) {
      case 'cpu usage':
        return <Cpu className="h-4 w-4" />;
      case 'memory usage':
        return <MemoryStick className="h-4 w-4" />;
      case 'disk usage':
        return <HardDrive className="h-4 w-4" />;
      case 'response time':
        return <Zap className="h-4 w-4" />;
      case 'requests/min':
        return <Network className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Overall System Health */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5 text-primary" />
                System Health Overview
              </CardTitle>
              <CardDescription>Real-time system performance monitoring</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {health && getStatusIcon(health.overall_status)}
              <Badge variant={health?.overall_status === 'healthy' ? 'default' : 'destructive'}>
                {health?.overall_status || 'Unknown'}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {health && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50/50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{health.uptime}%</div>
                <div className="text-sm text-muted-foreground">Uptime</div>
              </div>
              <div className="text-center p-4 bg-green-50/50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{health.response_time}ms</div>
                <div className="text-sm text-muted-foreground">Response Time</div>
              </div>
              <div className="text-center p-4 bg-purple-50/50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{health.active_connections}</div>
                <div className="text-sm text-muted-foreground">Active Connections</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-600" />
            Performance Metrics
          </CardTitle>
          <CardDescription>Live system resource utilization</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {metrics.map((metric, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    {getMetricIcon(metric.metric_name)}
                  </div>
                  <div>
                    <div className="font-medium">{metric.metric_name}</div>
                    <div className="text-sm text-muted-foreground">
                      Updated: {new Date(metric.last_updated).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">
                    {metric.current_value}
                    {metric.metric_name.includes('Usage') ? '%' : 
                     metric.metric_name.includes('Time') ? 'ms' : 
                     metric.metric_name.includes('Requests') ? '/min' : ''}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant={
                        metric.threshold_status === 'normal' ? 'default' :
                        metric.threshold_status === 'warning' ? 'secondary' : 'destructive'
                      }
                      className="text-xs"
                    >
                      {metric.threshold_status}
                    </Badge>
                    <span className={cn(
                      'text-sm font-medium',
                      metric.trend === 'up' ? 'text-red-600' :
                      metric.trend === 'down' ? 'text-green-600' : 'text-blue-600'
                    )}>
                      {metric.trend === 'up' ? '↗' : metric.trend === 'down' ? '↙' : '→'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Active Alerts */}
      {alerts.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <AlertTriangle className="h-5 w-5" />
              Active Alerts ({alerts.length})
            </CardTitle>
            <CardDescription>System alerts requiring attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(alert.type)}
                    <div>
                      <div className="font-medium">{alert.title}</div>
                      <div className="text-sm text-muted-foreground">{alert.message}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        <Clock className="h-3 w-3 inline mr-1" />
                        {new Date(alert.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={alert.type === 'critical' ? 'destructive' : 'secondary'}>
                      {alert.type}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => clearAlert(alert.id)}
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Refresh Controls */}
      <div className="flex justify-center">
        <Button onClick={refreshHealth} variant="outline">
          <Activity className="h-4 w-4 mr-2" />
          Refresh Status
        </Button>
      </div>
    </div>
  );
};

export default RealtimeSystemStatus;