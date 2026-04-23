import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Shield, CheckCircle, AlertTriangle, XCircle, RefreshCw, Settings, Zap, Activity, PlayCircle } from 'lucide-react';
import { useServicesHealth } from '@/hooks/dashboard/useServicesHealth';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { formatNumber } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

const ServicesMonitor: React.FC = () => {
  const [refreshing, setRefreshing] = useState<string | null>(null);
  const { data: servicesData, isLoading, refetch } = useServicesHealth();

  const handleServiceAction = async (serviceId: string, action: 'restart' | 'heal' | 'optimize') => {
    setRefreshing(serviceId);
    try {
      const { data, error } = await supabase.functions.invoke('services-health', {
        body: { serviceId, action }
      });

      if (error) throw error;

      toast({
        title: `Service ${action} completed`,
        description: `${serviceId} has been ${action}ed successfully.`,
      });
      await refetch();
    } catch (error) {
      toast({
        title: `Service ${action} failed`,
        description: `Failed to ${action} ${serviceId}. Please try again.`,
        variant: "destructive",
      });
    } finally {
      setRefreshing(null);
    }
  };

  const handleRefreshAll = async () => {
    setRefreshing('all');
    try {
      await refetch();
      toast({
        title: "Services Refreshed",
        description: "All service health data has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Refresh Failed",
        description: "Failed to refresh service data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setRefreshing(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner />
        <span className="ml-2">Loading services health...</span>
      </div>
    );
  }

  const services = [
    {
      id: 'auth-service',
      name: 'Authentication Service',
      status: 'healthy',
      uptime: 99.98,
      responseTime: 89,
      requests: 125400,
      errors: 12,
      dependencies: ['database', 'redis-cache'],
      version: 'v2.1.4',
      instances: 3,
      memory: 256,
      cpu: 15,
      lastDeployment: '2 days ago'
    },
    {
      id: 'payment-service',
      name: 'Payment Processing',
      status: 'warning',
      uptime: 99.85,
      responseTime: 1240,
      requests: 45600,
      errors: 89,
      dependencies: ['stripe-api', 'database'],
      version: 'v1.8.2',
      instances: 2,
      memory: 512,
      cpu: 67,
      lastDeployment: '5 days ago'
    },
    {
      id: 'notification-service',
      name: 'Notification Service',
      status: 'healthy',
      uptime: 99.95,
      responseTime: 145,
      requests: 89200,
      errors: 23,
      dependencies: ['email-provider', 'sms-provider'],
      version: 'v3.0.1',
      instances: 4,
      memory: 128,
      cpu: 23,
      lastDeployment: '1 day ago'
    },
    {
      id: 'file-service',
      name: 'File Storage Service',
      status: 'healthy',
      uptime: 99.92,
      responseTime: 234,
      requests: 67800,
      errors: 45,
      dependencies: ['aws-s3', 'cloudfront'],
      version: 'v2.5.0',
      instances: 3,
      memory: 512,
      cpu: 34,
      lastDeployment: '3 days ago'
    },
    {
      id: 'analytics-service',
      name: 'Analytics Engine',
      status: 'critical',
      uptime: 98.2,
      responseTime: 2340,
      requests: 234000,
      errors: 567,
      dependencies: ['database', 'data-warehouse'],
      version: 'v1.9.8',
      instances: 1,
      memory: 1024,
      cpu: 89,
      lastDeployment: '1 week ago'
    },
    {
      id: 'search-service',
      name: 'Search Service',
      status: 'healthy',
      uptime: 99.89,
      responseTime: 78,
      requests: 345600,
      errors: 34,
      dependencies: ['elasticsearch', 'redis-cache'],
      version: 'v4.2.1',
      instances: 5,
      memory: 256,
      cpu: 45,
      lastDeployment: '4 hours ago'
    }
  ];

  const healthTrend = [
    { time: '00:00', healthy: 6, warning: 0, critical: 0 },
    { time: '04:00', healthy: 6, warning: 0, critical: 0 },
    { time: '08:00', healthy: 5, warning: 1, critical: 0 },
    { time: '12:00', healthy: 4, warning: 1, critical: 1 },
    { time: '16:00', healthy: 5, warning: 1, critical: 0 },
    { time: '20:00', healthy: 4, warning: 1, critical: 1 }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="h-5 w-5 text-success" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-warning" />;
      case 'critical': return <XCircle className="h-5 w-5 text-destructive" />;
      default: return <Activity className="h-5 w-5 text-muted-foreground" />;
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

  const healthyServices = services.filter(s => s.status === 'healthy').length;
  const warningServices = services.filter(s => s.status === 'warning').length;
  const criticalServices = services.filter(s => s.status === 'critical').length;
  const totalRequests = services.reduce((sum, service) => sum + service.requests, 0);
  const avgUptime = services.reduce((sum, service) => sum + service.uptime, 0) / services.length;

  return (
    <div className="space-y-6">
      {/* Header with Refresh Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Services Health Monitor</h2>
          <p className="text-muted-foreground">Comprehensive service monitoring and dependency tracking</p>
        </div>
        <Button
          onClick={handleRefreshAll}
          disabled={refreshing === 'all'}
          variant="outline"
          className="flex items-center gap-2"
        >
          {refreshing === 'all' ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Refresh All
        </Button>
      </div>

      {/* Services Overview KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-success/5 border-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Healthy Services</p>
                <p className="text-2xl font-bold text-success">{healthyServices}/{services.length}</p>
                <p className="text-xs text-muted-foreground mt-1">Operating normally</p>
              </div>
              <div className="text-success p-3 rounded-full bg-background">
                <CheckCircle className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-primary/5 border-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">System Uptime</p>
                <p className="text-2xl font-bold text-primary">{avgUptime.toFixed(2)}%</p>
                <p className="text-xs text-muted-foreground mt-1">Average across all services</p>
              </div>
              <div className="text-primary p-3 rounded-full bg-background">
                <Activity className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-accent/5 border-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Requests</p>
                <p className="text-2xl font-bold text-accent">{formatNumber(totalRequests)}</p>
                <p className="text-xs text-muted-foreground mt-1">Last 24 hours</p>
              </div>
              <div className="text-accent p-3 rounded-full bg-background">
                <Zap className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-warning/5 border-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Issues</p>
                <p className="text-2xl font-bold text-warning">{warningServices + criticalServices}</p>
                <p className="text-xs text-muted-foreground mt-1">{criticalServices} critical, {warningServices} warning</p>
              </div>
              <div className="text-warning p-3 rounded-full bg-background">
                <AlertTriangle className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Service Health Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Service Health Trend (24h)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={healthTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip 
                  formatter={(value: number, name: string) => [value, name === 'healthy' ? 'Healthy' : name === 'warning' ? 'Warning' : 'Critical']}
                />
                <Line type="monotone" dataKey="healthy" stroke="hsl(var(--success))" strokeWidth={3} />
                <Line type="monotone" dataKey="warning" stroke="hsl(var(--warning))" strokeWidth={3} />
                <Line type="monotone" dataKey="critical" stroke="hsl(var(--destructive))" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Services Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {services.map((service, index) => (
          <Card key={index} className={`${
            service.status === 'critical' ? 'border-destructive/50 bg-destructive/5' : 
            service.status === 'warning' ? 'border-warning/50 bg-warning/5' : 
            'border-success/50 bg-success/5'
          }`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(service.status)}
                  <div>
                    <CardTitle className="text-lg">{service.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {service.version} • {service.instances} instances • Updated {service.lastDeployment}
                    </p>
                  </div>
                </div>
                {getStatusBadge(service.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Service Metrics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Uptime</span>
                    <span className="font-medium">{service.uptime}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Response Time</span>
                    <span className={`font-medium ${service.responseTime > 1000 ? 'text-destructive' : service.responseTime > 500 ? 'text-warning' : 'text-success'}`}>
                      {service.responseTime}ms
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Requests (24h)</span>
                    <span className="font-medium">{formatNumber(service.requests)}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>CPU Usage</span>
                    <span className={`font-medium ${service.cpu > 80 ? 'text-destructive' : service.cpu > 60 ? 'text-warning' : 'text-success'}`}>
                      {service.cpu}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Memory</span>
                    <span className="font-medium">{service.memory}MB</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Errors (24h)</span>
                    <span className={`font-medium ${service.errors > 100 ? 'text-destructive' : service.errors > 50 ? 'text-warning' : 'text-success'}`}>
                      {service.errors}
                    </span>
                  </div>
                </div>
              </div>

              {/* Progress Bars */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>CPU Usage</span>
                  <span>{service.cpu}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${service.cpu > 80 ? 'bg-destructive' : service.cpu > 60 ? 'bg-warning' : 'bg-success'}`}
                    style={{ width: `${service.cpu}%` }}
                  ></div>
                </div>
              </div>

              {/* Dependencies */}
              <div>
                <div className="text-sm font-medium mb-2">Dependencies</div>
                <div className="flex flex-wrap gap-2">
                  {service.dependencies.map((dep, depIndex) => (
                    <Badge key={depIndex} variant="outline" className="text-xs">{dep}</Badge>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleServiceAction(service.id, 'restart')}
                  disabled={refreshing === service.id}
                  className="flex-1"
                >
                  {refreshing === service.id ? (
                    <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <PlayCircle className="h-4 w-4 mr-1" />
                  )}
                  Restart
                </Button>
                {service.status !== 'healthy' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleServiceAction(service.id, 'heal')}
                    disabled={refreshing === service.id}
                    className="flex-1"
                  >
                    <Shield className="h-4 w-4 mr-1" />
                    Auto-Heal
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleServiceAction(service.id, 'optimize')}
                  disabled={refreshing === service.id}
                  className="flex-1"
                >
                  <Settings className="h-4 w-4 mr-1" />
                  Optimize
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Service Dependencies & Integration Status */}
      <Card>
        <CardHeader>
          <CardTitle>🔗 Service Dependencies & Integration Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Database Cluster', status: 'healthy', connections: 6, latency: '12ms', version: 'PostgreSQL 15.3' },
              { name: 'Redis Cache', status: 'healthy', connections: 4, latency: '8ms', version: 'Redis 7.0' },
              { name: 'Stripe API', status: 'warning', connections: 2, latency: '450ms', version: 'API v2023-10-16' },
              { name: 'Email Provider', status: 'healthy', connections: 2, latency: '230ms', version: 'SendGrid v3' },
              { name: 'AWS S3', status: 'healthy', connections: 3, latency: '89ms', version: 'REST API 2006-03-01' },
              { name: 'Elasticsearch', status: 'healthy', connections: 1, latency: '45ms', version: 'ES 8.10.2' }
            ].map((integration, index) => (
              <div key={index} className="p-4 bg-muted/30 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium">{integration.name}</div>
                  {getStatusBadge(integration.status)}
                </div>
                <div className="text-sm text-muted-foreground space-y-1">
                  <div>Connections: {integration.connections}</div>
                  <div>Latency: {integration.latency}</div>
                  <div>Version: {integration.version}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Self-Healing & Incidents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>🤖 Self-Healing & Automation Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-success/10 rounded border border-success/20">
                <div className="font-medium text-success mb-1">Auto-Recovery</div>
                <div className="text-sm text-muted-foreground">Enabled • 3 services healed today</div>
                <div className="text-xs text-muted-foreground mt-1">Last: 2 hours ago</div>
              </div>
              <div className="p-4 bg-success/10 rounded border border-success/20">
                <div className="font-medium text-success mb-1">Health Checks</div>
                <div className="text-sm text-muted-foreground">Running • Every 30 seconds</div>
                <div className="text-xs text-muted-foreground mt-1">5,432 checks today</div>
              </div>
              <div className="p-4 bg-primary/10 rounded border border-primary/20">
                <div className="font-medium text-primary mb-1">Load Balancing</div>
                <div className="text-sm text-muted-foreground">Active • Traffic optimized</div>
                <div className="text-xs text-muted-foreground mt-1">15 instances managed</div>
              </div>
              <div className="p-4 bg-warning/10 rounded border border-warning/20">
                <div className="font-medium text-warning mb-1">Circuit Breakers</div>
                <div className="text-sm text-muted-foreground">1 active • Payment service</div>
                <div className="text-xs text-muted-foreground mt-1">Protecting from cascading failures</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>⚠️ Recent Incidents & Resolutions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 bg-destructive/10 rounded border border-destructive/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-destructive">Analytics Service Outage</div>
                    <div className="text-sm text-muted-foreground">High memory usage caused service crash</div>
                    <div className="text-xs text-muted-foreground">Started: 2 hours ago • Auto-resolved: 45 minutes ago</div>
                  </div>
                  <Badge className="bg-success/10 text-success border-success/20">Resolved</Badge>
                </div>
              </div>
              
              <div className="p-3 bg-warning/10 rounded border border-warning/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-warning">Payment Service Degradation</div>
                    <div className="text-sm text-muted-foreground">Stripe API latency spike affecting response times</div>
                    <div className="text-xs text-muted-foreground">Started: 15 minutes ago • Investigating</div>
                  </div>
                  <Badge variant="default" className="bg-warning/10 text-warning border-warning/20">Active</Badge>
                </div>
              </div>

              <div className="p-3 bg-success/10 rounded border border-success/20">
                <div className="text-sm text-success text-center">
                  ✅ All other services operating within normal parameters
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Service Performance Summary */}
      <Card>
        <CardHeader>
          <CardTitle>📊 Service Performance Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-medium">Service</th>
                  <th className="text-left p-3 font-medium">Status</th>
                  <th className="text-left p-3 font-medium">Uptime</th>
                  <th className="text-left p-3 font-medium">Response Time</th>
                  <th className="text-left p-3 font-medium">Requests/24h</th>
                  <th className="text-left p-3 font-medium">Error Rate</th>
                  <th className="text-left p-3 font-medium">CPU</th>
                  <th className="text-left p-3 font-medium">Instances</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service, index) => (
                  <tr key={index} className="border-b hover:bg-muted/50">
                    <td className="p-3 font-medium">{service.name}</td>
                    <td className="p-3">{getStatusBadge(service.status)}</td>
                    <td className="p-3">
                      <span className={service.uptime > 99.5 ? 'text-success' : service.uptime > 99 ? 'text-warning' : 'text-destructive'}>
                        {service.uptime}%
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={service.responseTime > 1000 ? 'text-destructive' : service.responseTime > 500 ? 'text-warning' : 'text-success'}>
                        {service.responseTime}ms
                      </span>
                    </td>
                    <td className="p-3">{formatNumber(service.requests)}</td>
                    <td className="p-3">
                      <span className={(service.errors / service.requests * 100) > 1 ? 'text-destructive' : (service.errors / service.requests * 100) > 0.5 ? 'text-warning' : 'text-success'}>
                        {((service.errors / service.requests) * 100).toFixed(2)}%
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={service.cpu > 80 ? 'text-destructive' : service.cpu > 60 ? 'text-warning' : 'text-success'}>
                        {service.cpu}%
                      </span>
                    </td>
                    <td className="p-3">{service.instances}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ServicesMonitor;