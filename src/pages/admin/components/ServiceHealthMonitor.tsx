
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Activity,
  CheckCircle,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Server,
  Database,
  Globe,
  Shield,
  Zap,
  Clock
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ServiceHealth {
  id: string;
  name: string;
  status: 'healthy' | 'warning' | 'critical' | 'offline';
  uptime: number;
  responseTime: number;
  lastCheck: string;
  issues: number;
  description: string;
  icon: React.ReactNode;
}

const ServiceHealthMonitor: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);

  const services: ServiceHealth[] = [
    {
      id: 'api',
      name: 'API Gateway',
      status: 'healthy',
      uptime: 99.9,
      responseTime: 245,
      lastCheck: '2 minutes ago',
      issues: 0,
      description: 'Main API endpoint handling all service requests',
      icon: <Server className="h-5 w-5" />
    },
    {
      id: 'database',
      name: 'Database Cluster',
      status: 'healthy',
      uptime: 99.8,
      responseTime: 89,
      lastCheck: '1 minute ago',
      issues: 0,
      description: 'Primary PostgreSQL database cluster',
      icon: <Database className="h-5 w-5" />
    },
    {
      id: 'auth',
      name: 'Authentication Service',
      status: 'warning',
      uptime: 98.5,
      responseTime: 320,
      lastCheck: '3 minutes ago',
      issues: 2,
      description: 'User authentication and authorization',
      icon: <Shield className="h-5 w-5" />
    },
    {
      id: 'payments',
      name: 'Payment Gateway',
      status: 'healthy',
      uptime: 99.7,
      responseTime: 156,
      lastCheck: '1 minute ago',
      issues: 0,
      description: 'Payment processing and billing',
      icon: <Zap className="h-5 w-5" />
    },
    {
      id: 'cdn',
      name: 'Content Delivery',
      status: 'healthy',
      uptime: 99.9,
      responseTime: 45,
      lastCheck: '30 seconds ago',
      issues: 0,
      description: 'Global CDN for static assets',
      icon: <Globe className="h-5 w-5" />
    },
    {
      id: 'email',
      name: 'Email Service',
      status: 'critical',
      uptime: 95.2,
      responseTime: 2100,
      lastCheck: '5 minutes ago',
      issues: 5,
      description: 'Email delivery and notifications',
      icon: <Activity className="h-5 w-5" />
    }
  ];

  const performanceData = [
    { time: '00:00', api: 245, database: 89, auth: 320, payments: 156 },
    { time: '04:00', api: 234, database: 92, auth: 285, payments: 145 },
    { time: '08:00', api: 278, database: 95, auth: 298, payments: 167 },
    { time: '12:00', api: 256, database: 88, auth: 310, payments: 159 },
    { time: '16:00', api: 245, database: 91, auth: 320, payments: 156 },
    { time: '20:00', api: 239, database: 87, auth: 315, payments: 152 }
  ];

  const getStatusIcon = (status: ServiceHealth['status']) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'critical':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'offline':
        return <XCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: ServiceHealth['status']) => {
    switch (status) {
      case 'healthy':
        return <Badge className="bg-green-100 text-green-800">Healthy</Badge>;
      case 'warning':
        return <Badge className="bg-yellow-100 text-yellow-800">Warning</Badge>;
      case 'critical':
        return <Badge className="bg-red-100 text-red-800">Critical</Badge>;
      case 'offline':
        return <Badge className="bg-gray-100 text-gray-800">Offline</Badge>;
    }
  };

  const getUptimeColor = (uptime: number) => {
    if (uptime >= 99.5) return 'text-green-600';
    if (uptime >= 98) return 'text-yellow-600';
    return 'text-red-600';
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setRefreshing(false);
  };

  const overallHealth = {
    healthy: services.filter(s => s.status === 'healthy').length,
    warning: services.filter(s => s.status === 'warning').length,
    critical: services.filter(s => s.status === 'critical').length,
    offline: services.filter(s => s.status === 'offline').length,
    avgUptime: services.reduce((sum, s) => sum + s.uptime, 0) / services.length,
    totalIssues: services.reduce((sum, s) => sum + s.issues, 0)
  };

  return (
    <div className="space-y-6">
      {/* Health Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Healthy Services</p>
                <p className="text-2xl font-bold">{overallHealth.healthy}/{services.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Overall Uptime</p>
                <p className={`text-2xl font-bold ${getUptimeColor(overallHealth.avgUptime)}`}>
                  {overallHealth.avgUptime.toFixed(1)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              <div>
                <p className="text-sm text-muted-foreground">Active Issues</p>
                <p className="text-2xl font-bold">{overallHealth.totalIssues}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Avg Response</p>
                <p className="text-2xl font-bold">245ms</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="services" className="w-full">
        <div className="flex justify-between items-center mb-4">
          <TabsList>
            <TabsTrigger value="services">Service Status</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="incidents">Incidents</TabsTrigger>
          </TabsList>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <TabsContent value="services">
          <div className="grid gap-4">
            {services.map((service) => (
              <Card key={service.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-lg bg-muted">
                        {service.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{service.name}</h3>
                          {getStatusIcon(service.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">{service.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      {getStatusBadge(service.status)}
                      <p className="text-xs text-muted-foreground mt-1">
                        Last check: {service.lastCheck}
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Uptime</p>
                      <p className={`font-semibold ${getUptimeColor(service.uptime)}`}>
                        {service.uptime}%
                      </p>
                      <Progress value={service.uptime} className="h-2 mt-1" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Response Time</p>
                      <p className="font-semibold">{service.responseTime}ms</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Active Issues</p>
                      <p className="font-semibold">{service.issues}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="performance">
          <Card>
            <CardHeader>
              <CardTitle>Response Time Trends (24h)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="api" stroke="#3b82f6" name="API Gateway" />
                  <Line type="monotone" dataKey="database" stroke="#10b981" name="Database" />
                  <Line type="monotone" dataKey="auth" stroke="#f59e0b" name="Auth Service" />
                  <Line type="monotone" dataKey="payments" stroke="#8b5cf6" name="Payments" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="incidents">
          <Card>
            <CardHeader>
              <CardTitle>Recent Incidents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-3 rounded-lg border">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  <div className="flex-1">
                    <p className="font-medium">Authentication Service Slowdown</p>
                    <p className="text-sm text-muted-foreground">
                      Increased response times detected - investigating
                    </p>
                    <p className="text-xs text-muted-foreground">2 hours ago</p>
                  </div>
                  <Badge className="bg-yellow-100 text-yellow-800">Investigating</Badge>
                </div>
                
                <div className="flex items-center gap-4 p-3 rounded-lg border">
                  <XCircle className="h-5 w-5 text-red-500" />
                  <div className="flex-1">
                    <p className="font-medium">Email Service Outage</p>
                    <p className="text-sm text-muted-foreground">
                      Email delivery temporarily unavailable
                    </p>
                    <p className="text-xs text-muted-foreground">4 hours ago</p>
                  </div>
                  <Badge className="bg-red-100 text-red-800">Critical</Badge>
                </div>
                
                <div className="flex items-center gap-4 p-3 rounded-lg border">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <div className="flex-1">
                    <p className="font-medium">Database Maintenance Completed</p>
                    <p className="text-sm text-muted-foreground">
                      Scheduled maintenance window completed successfully
                    </p>
                    <p className="text-xs text-muted-foreground">1 day ago</p>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Resolved</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ServiceHealthMonitor;
