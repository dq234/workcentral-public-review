import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Activity, 
  Server, 
  Zap, 
  HardDrive,
  Wifi,
  Clock,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

interface SystemMetricsProps {
  data: {
    avgResponseTime: number;
    uptime: number;
    errorRate: number;
    throughput: number;
    cpuUsage: number;
    memoryUsage: number;
    diskUsage: number;
    networkLatency: number;
  };
}

export const SystemMetricsOverview: React.FC<SystemMetricsProps> = ({ data }) => {
  const getStatusColor = (value: number, thresholds: { good: number; warning: number }) => {
    if (value <= thresholds.good) return 'text-green-600';
    if (value <= thresholds.warning) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getProgressColor = (value: number, thresholds: { good: number; warning: number }) => {
    if (value <= thresholds.good) return 'bg-green-500';
    if (value <= thresholds.warning) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const metrics = [
    {
      title: 'Response Time',
      value: `${data.avgResponseTime}ms`,
      icon: Clock,
      progress: Math.min((data.avgResponseTime / 500) * 100, 100),
      status: data.avgResponseTime <= 200 ? 'excellent' : data.avgResponseTime <= 500 ? 'good' : 'poor',
      threshold: { good: 200, warning: 500 },
      description: 'Average API response time'
    },
    {
      title: 'Uptime',
      value: `${data.uptime.toFixed(2)}%`,
      icon: CheckCircle,
      progress: data.uptime,
      status: data.uptime >= 99.9 ? 'excellent' : data.uptime >= 99.5 ? 'good' : 'poor',
      threshold: { good: 99.9, warning: 99.5 },
      description: 'System availability'
    },
    {
      title: 'Error Rate',
      value: `${data.errorRate.toFixed(2)}%`,
      icon: AlertTriangle,
      progress: Math.min((data.errorRate / 5) * 100, 100),
      status: data.errorRate <= 1 ? 'excellent' : data.errorRate <= 3 ? 'good' : 'poor',
      threshold: { good: 1, warning: 3 },
      description: 'Request failure rate'
    },
    {
      title: 'Throughput',
      value: `${data.throughput}/hr`,
      icon: Activity,
      progress: Math.min((data.throughput / 1000) * 100, 100),
      status: 'good',
      threshold: { good: 500, warning: 1000 },
      description: 'Requests per hour'
    },
  ];

  const resourceMetrics = [
    {
      title: 'CPU Usage',
      value: data.cpuUsage,
      icon: Server,
      color: data.cpuUsage <= 60 ? 'green' : data.cpuUsage <= 80 ? 'yellow' : 'red',
    },
    {
      title: 'Memory Usage',
      value: data.memoryUsage,
      icon: HardDrive,
      color: data.memoryUsage <= 70 ? 'green' : data.memoryUsage <= 85 ? 'yellow' : 'red',
    },
    {
      title: 'Disk Usage',
      value: data.diskUsage,
      icon: HardDrive,
      color: data.diskUsage <= 60 ? 'green' : data.diskUsage <= 80 ? 'yellow' : 'red',
    },
    {
      title: 'Network Latency',
      value: data.networkLatency,
      icon: Wifi,
      color: data.networkLatency <= 10 ? 'green' : data.networkLatency <= 20 ? 'yellow' : 'red',
      unit: 'ms'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Key Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <Card key={index}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm font-medium text-muted-foreground">
                      {metric.title}
                    </span>
                  </div>
                  <Badge 
                    variant={
                      metric.status === 'excellent' ? 'default' : 
                      metric.status === 'good' ? 'secondary' : 'destructive'
                    }
                    className="text-xs"
                  >
                    {metric.status === 'excellent' ? 'Excellent' : 
                     metric.status === 'good' ? 'Good' : 'Poor'}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <div className="text-2xl font-bold">{metric.value}</div>
                  <Progress 
                    value={metric.progress} 
                    className="h-2"
                  />
                  <p className="text-xs text-muted-foreground">
                    {metric.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Resource Usage */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5 text-blue-600" />
            System Resource Usage
          </CardTitle>
          <CardDescription>
            Current system resource utilization and performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {resourceMetrics.map((resource, index) => {
              const Icon = resource.icon;
              const colorClasses = {
                green: 'text-green-600 bg-green-50 border-green-200',
                yellow: 'text-yellow-600 bg-yellow-50 border-yellow-200',
                red: 'text-red-600 bg-red-50 border-red-200',
              };
              
              return (
                <div key={index} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{resource.title}</span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold">
                        {resource.value.toFixed(1)}{resource.unit || '%'}
                      </span>
                      <div 
                        className={`px-2 py-1 rounded-full text-xs font-medium border ${
                          colorClasses[resource.color as keyof typeof colorClasses]
                        }`}
                      >
                        {resource.color === 'green' ? 'Normal' : 
                         resource.color === 'yellow' ? 'Warning' : 'Critical'}
                      </div>
                    </div>
                    
                    <Progress 
                      value={resource.unit === 'ms' ? Math.min((resource.value / 50) * 100, 100) : resource.value} 
                      className="h-3"
                    />
                    
                    <div className="text-xs text-muted-foreground">
                      {resource.color === 'green' && 'Operating within normal parameters'}
                      {resource.color === 'yellow' && 'Approaching threshold limits'}
                      {resource.color === 'red' && 'Exceeds recommended thresholds'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* System Health Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Performance Score
            </CardTitle>
            <CardDescription>
              Overall system performance rating
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(() => {
                const score = Math.round(
                  ((data.uptime / 100) * 25) +
                  ((500 - Math.min(data.avgResponseTime, 500)) / 500 * 25) +
                  ((5 - Math.min(data.errorRate, 5)) / 5 * 25) +
                  ((100 - data.cpuUsage) / 100 * 25)
                );
                
                return (
                  <>
                    <div className="flex items-center justify-between">
                      <div className="text-4xl font-bold text-green-600">
                        {score}
                      </div>
                      <Badge 
                        variant={score >= 80 ? "default" : score >= 60 ? "secondary" : "destructive"}
                        className="text-lg px-3 py-1"
                      >
                        {score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : 'Needs Attention'}
                      </Badge>
                    </div>
                    <Progress value={score} className="h-4" />
                    <div className="text-sm text-muted-foreground">
                      {score >= 80 && 'Your system is performing exceptionally well'}
                      {score >= 60 && score < 80 && 'System performance is satisfactory'}
                      {score < 60 && 'Consider optimizing system performance'}
                    </div>
                  </>
                );
              })()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-blue-600" />
              Quick Insights
            </CardTitle>
            <CardDescription>
              Performance recommendations and insights
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(() => {
                const insights = [];
                
                if (data.avgResponseTime > 300) {
                  insights.push({
                    type: 'warning',
                    message: 'Response times are elevated. Consider optimizing database queries.',
                    icon: AlertTriangle
                  });
                }
                
                if (data.errorRate > 2) {
                  insights.push({
                    type: 'error',
                    message: 'Error rate is above normal. Check recent deployments.',
                    icon: AlertTriangle
                  });
                }
                
                if (data.cpuUsage > 80) {
                  insights.push({
                    type: 'warning',
                    message: 'CPU usage is high. Consider scaling resources.',
                    icon: Server
                  });
                }
                
                if (insights.length === 0) {
                  insights.push({
                    type: 'success',
                    message: 'All systems operating normally. Great job!',
                    icon: CheckCircle
                  });
                }
                
                return insights.slice(0, 3).map((insight, index) => {
                  const Icon = insight.icon;
                  return (
                    <div key={index} className={`flex items-start gap-2 p-3 rounded-lg ${
                      insight.type === 'success' ? 'bg-green-50 border border-green-200' :
                      insight.type === 'warning' ? 'bg-yellow-50 border border-yellow-200' :
                      'bg-red-50 border border-red-200'
                    }`}>
                      <Icon className={`h-4 w-4 mt-0.5 ${
                        insight.type === 'success' ? 'text-green-600' :
                        insight.type === 'warning' ? 'text-yellow-600' :
                        'text-red-600'
                      }`} />
                      <span className={`text-sm ${
                        insight.type === 'success' ? 'text-green-800' :
                        insight.type === 'warning' ? 'text-yellow-800' :
                        'text-red-800'
                      }`}>
                        {insight.message}
                      </span>
                    </div>
                  );
                });
              })()}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};