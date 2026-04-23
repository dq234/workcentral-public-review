import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Cpu, HardDrive, Wifi, Activity, Server, AlertTriangle } from 'lucide-react';
import { useSystemPerformanceMetrics, usePerformanceAlerts } from '@/hooks/dashboard/usePerformanceData';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

const SystemPerformanceOverview: React.FC = () => {
  const { data: metrics, isLoading } = useSystemPerformanceMetrics();
  const { data: alerts, isLoading: alertsLoading } = usePerformanceAlerts();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner />
        <span className="ml-2">Loading system performance...</span>
      </div>
    );
  }

  const getPerformanceStatus = (value: number, type: 'usage' | 'uptime' | 'response') => {
    if (type === 'uptime') {
      return value >= 99.5 ? 'excellent' : value >= 99 ? 'good' : value >= 95 ? 'warning' : 'critical';
    }
    if (type === 'response') {
      return value <= 200 ? 'excellent' : value <= 500 ? 'good' : value <= 1000 ? 'warning' : 'critical';
    }
    // usage type
    return value <= 50 ? 'excellent' : value <= 70 ? 'good' : value <= 85 ? 'warning' : 'critical';
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'bg-green-100 text-green-800';
      case 'good': return 'bg-blue-100 text-blue-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const performanceMetrics = [
    {
      title: 'CPU Usage',
      value: metrics?.cpu_usage || 0,
      icon: Cpu,
      unit: '%',
      status: getPerformanceStatus(metrics?.cpu_usage || 0, 'usage')
    },
    {
      title: 'Memory Usage',
      value: metrics?.memory_usage || 0,
      icon: HardDrive,
      unit: '%',
      status: getPerformanceStatus(metrics?.memory_usage || 0, 'usage')
    },
    {
      title: 'Network Latency',
      value: metrics?.network_latency || 0,
      icon: Wifi,
      unit: 'ms',
      status: getPerformanceStatus(metrics?.network_latency || 0, 'response')
    },
    {
      title: 'System Uptime',
      value: metrics?.uptime_percentage || 0,
      icon: Server,
      unit: '%',
      status: getPerformanceStatus(metrics?.uptime_percentage || 0, 'uptime')
    }
  ];

  const criticalAlerts = alerts?.filter(alert => alert.severity === 'critical') || [];
  const warningAlerts = alerts?.filter(alert => alert.severity === 'high') || [];

  return (
    <div className="space-y-6">
      {/* System Health Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            System Health Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {performanceMetrics.map((metric, index) => (
              <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  <metric.icon className="h-8 w-8 text-blue-600" />
                </div>
                <div className="text-2xl font-bold mb-1">
                  {metric.value.toFixed(metric.unit === '%' ? 1 : 0)}{metric.unit}
                </div>
                <div className="text-sm font-medium text-gray-600 mb-2">{metric.title}</div>
                <Badge className={getStatusBadgeColor(metric.status)}>
                  {metric.status.charAt(0).toUpperCase() + metric.status.slice(1)}
                </Badge>
                <div className="mt-2">
                  <Progress 
                    value={metric.unit === '%' ? metric.value : Math.min((metric.value / 1000) * 100, 100)} 
                    className="h-2"
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Performance Metrics Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Resource Utilization</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">CPU Usage</span>
                <span className="text-sm">{metrics?.cpu_usage?.toFixed(1) || 0}%</span>
              </div>
              <Progress value={metrics?.cpu_usage || 0} className="h-2" />

              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Memory Usage</span>
                <span className="text-sm">{metrics?.memory_usage?.toFixed(1) || 0}%</span>
              </div>
              <Progress value={metrics?.memory_usage || 0} className="h-2" />

              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Disk Usage</span>
                <span className="text-sm">{metrics?.disk_usage?.toFixed(1) || 0}%</span>
              </div>
              <Progress value={metrics?.disk_usage || 0} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Connection & Response Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded">
                <div className="text-2xl font-bold text-blue-600">
                  {metrics?.active_connections || 0}
                </div>
                <div className="text-sm text-blue-600">Active Connections</div>
              </div>
              
              <div className="text-center p-3 bg-green-50 rounded">
                <div className="text-2xl font-bold text-green-600">
                  {metrics?.response_time_avg?.toFixed(0) || 0}ms
                </div>
                <div className="text-sm text-green-600">Avg Response Time</div>
              </div>
              
              <div className="text-center p-3 bg-purple-50 rounded">
                <div className="text-2xl font-bold text-purple-600">
                  {metrics?.uptime_percentage?.toFixed(2) || 0}%
                </div>
                <div className="text-sm text-purple-600">Uptime</div>
              </div>
              
              <div className="text-center p-3 bg-red-50 rounded">
                <div className="text-2xl font-bold text-red-600">
                  {metrics?.error_rate?.toFixed(2) || 0}%
                </div>
                <div className="text-sm text-red-600">Error Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Alerts */}
      {!alertsLoading && (criticalAlerts.length > 0 || warningAlerts.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Performance Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {criticalAlerts.map((alert, index) => (
              <Alert key={index} className="border-red-200 bg-red-50">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-medium">{alert.message}</span>
                      <div className="text-sm mt-1">
                        Current: {alert.current_value} | Threshold: {alert.threshold}
                      </div>
                    </div>
                    <Badge className="bg-red-100 text-red-800">CRITICAL</Badge>
                  </div>
                </AlertDescription>
              </Alert>
            ))}
            
            {warningAlerts.slice(0, 3).map((alert, index) => (
              <Alert key={index} className="border-yellow-200 bg-yellow-50">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-medium">{alert.message}</span>
                      <div className="text-sm mt-1">
                        Current: {alert.current_value} | Threshold: {alert.threshold}
                      </div>
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">WARNING</Badge>
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SystemPerformanceOverview;