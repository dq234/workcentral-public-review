import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer
} from 'recharts';
import { 
  Server, 
  Database, 
  Cpu, 
  HardDrive,
  Wifi,
  AlertTriangle,
  CheckCircle,
  Activity,
  Monitor,
  Clock,
  Gauge,
  Zap,
  MemoryStick
} from 'lucide-react';

const SystemHealthMonitor: React.FC = () => {
  // Mock data for system health
  const systemMetrics = [
    {
      title: 'CPU Usage',
      value: '68%',
      status: 'normal',
      threshold: 80,
      icon: Cpu,
      description: 'Average across all instances'
    },
    {
      title: 'Memory Usage',
      value: '74%',
      status: 'warning',
      threshold: 85,
      icon: MemoryStick,
      description: 'RAM utilization'
    },
    {
      title: 'Disk Space',
      value: '45%',
      status: 'normal',
      threshold: 90,
      icon: HardDrive,
      description: 'Storage utilization'
    },
    {
      title: 'System Uptime',
      value: '99.8%',
      status: 'excellent',
      threshold: 99,
      icon: Clock,
      description: 'Last 30 days'
    }
  ];

  const serverPerformance = [
    { time: '00:00', cpu: 45, memory: 62, disk: 30, network: 25 },
    { time: '04:00', cpu: 35, memory: 58, disk: 32, network: 15 },
    { time: '08:00', cpu: 68, memory: 72, disk: 35, network: 45 },
    { time: '12:00', cpu: 78, memory: 82, disk: 38, network: 65 },
    { time: '16:00', cpu: 85, memory: 88, disk: 42, network: 72 },
    { time: '20:00', cpu: 72, memory: 78, disk: 40, network: 55 },
  ];

  const serviceStatus = [
    { name: 'Web Server', status: 'healthy', uptime: '99.9%', responseTime: '120ms' },
    { name: 'Database', status: 'healthy', uptime: '99.8%', responseTime: '45ms' },
    { name: 'API Gateway', status: 'healthy', uptime: '99.9%', responseTime: '78ms' },
    { name: 'Cache Server', status: 'warning', uptime: '98.5%', responseTime: '15ms' },
    { name: 'File Storage', status: 'healthy', uptime: '99.7%', responseTime: '200ms' },
    { name: 'Message Queue', status: 'healthy', uptime: '99.9%', responseTime: '5ms' },
  ];

  const alertsData = [
    {
      id: 1,
      type: 'warning',
      message: 'High memory usage on server-03',
      timestamp: '2 minutes ago',
      severity: 'medium'
    },
    {
      id: 2,
      type: 'info',
      message: 'Scheduled maintenance completed',
      timestamp: '1 hour ago',
      severity: 'low'
    },
    {
      id: 3,
      type: 'error',
      message: 'Database connection timeout',
      timestamp: '3 hours ago',
      severity: 'high'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'default';
      case 'excellent': return 'default';
      case 'normal': return 'secondary';
      case 'warning': return 'destructive';
      case 'error': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'excellent':
      case 'normal':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {systemMetrics.map((metric, index) => (
          <Card key={index} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
              <metric.icon className={`h-4 w-4 ${
                metric.status === 'excellent' || metric.status === 'normal' ? 'text-green-600' : 
                metric.status === 'warning' ? 'text-orange-600' : 'text-red-600'
              }`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-muted-foreground">{metric.description}</span>
                <Badge variant={getStatusColor(metric.status)}>
                  {metric.status}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="performance" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="performance" className="flex items-center gap-2">
            <Gauge className="h-4 w-4" />
            Performance
          </TabsTrigger>
          <TabsTrigger value="services" className="flex items-center gap-2">
            <Server className="h-4 w-4" />
            Services
          </TabsTrigger>
          <TabsTrigger value="infrastructure" className="flex items-center gap-2">
            <Monitor className="h-4 w-4" />
            Infrastructure
          </TabsTrigger>
          <TabsTrigger value="alerts" className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Alerts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>System Performance Metrics</CardTitle>
              <CardDescription>Real-time system resource utilization</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={serverPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value}%`, '']} />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="cpu" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    name="CPU Usage"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="memory" 
                    stroke="hsl(var(--secondary))" 
                    strokeWidth={2}
                    name="Memory Usage"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="disk" 
                    stroke="hsl(var(--accent))" 
                    strokeWidth={2}
                    name="Disk I/O"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="network" 
                    stroke="hsl(var(--muted))" 
                    strokeWidth={2}
                    name="Network"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {serviceStatus.map((service, index) => (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{service.name}</CardTitle>
                  {getStatusIcon(service.status)}
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-xs text-muted-foreground">Uptime</span>
                      <span className="text-xs font-medium">{service.uptime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-muted-foreground">Response Time</span>
                      <span className="text-xs font-medium">{service.responseTime}</span>
                    </div>
                    <Badge variant={getStatusColor(service.status)} className="w-full justify-center">
                      {service.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="infrastructure" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Resource Distribution</CardTitle>
                <CardDescription>Current resource allocation across services</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={serverPerformance.slice(-1)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value}%`, '']} />
                    <Bar dataKey="cpu" fill="hsl(var(--primary))" name="CPU" />
                    <Bar dataKey="memory" fill="hsl(var(--secondary))" name="Memory" />
                    <Bar dataKey="disk" fill="hsl(var(--accent))" name="Disk" />
                    <Bar dataKey="network" fill="hsl(var(--muted))" name="Network" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Infrastructure Status</CardTitle>
                <CardDescription>Current status of infrastructure components</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Load Balancer</span>
                    <Badge variant="default">Healthy</Badge>
                  </div>
                  <Progress value={95} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">CDN Performance</span>
                    <Badge variant="default">Optimal</Badge>
                  </div>
                  <Progress value={98} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">SSL Certificates</span>
                    <Badge variant="secondary">Valid</Badge>
                  </div>
                  <Progress value={100} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Backup Status</span>
                    <Badge variant="default">Up to Date</Badge>
                  </div>
                  <Progress value={100} className="h-2" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>System Alerts</CardTitle>
                <CardDescription>Recent system alerts and notifications</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                Configure Alerts
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alertsData.map((alert) => (
                  <div key={alert.id} className="flex items-start space-x-4 p-4 border rounded-lg">
                    <div className={`mt-0.5 ${
                      alert.type === 'error' ? 'text-red-600' :
                      alert.type === 'warning' ? 'text-orange-600' :
                      'text-blue-600'
                    }`}>
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">{alert.message}</p>
                      <p className="text-xs text-muted-foreground">{alert.timestamp}</p>
                    </div>
                    <Badge variant={
                      alert.severity === 'high' ? 'destructive' :
                      alert.severity === 'medium' ? 'secondary' :
                      'outline'
                    }>
                      {alert.severity}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SystemHealthMonitor;