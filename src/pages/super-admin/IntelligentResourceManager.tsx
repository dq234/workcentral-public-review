import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Server, Database, Cloud, Cpu, HardDrive, Network, TrendingUp, TrendingDown,
  AlertTriangle, CheckCircle, RefreshCw, Zap, DollarSign, BarChart3
} from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

const IntelligentResourceManager: React.FC = () => {
  const queryClient = useQueryClient();

  // Fetch system_health_metrics (latest per workspace for resource monitoring)
  const { data: healthMetrics = [], isLoading: metricsLoading } = useQuery({
    queryKey: ['system-health-metrics'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('system_health_metrics')
        .select('*')
        .order('recorded_at', { ascending: false })
        .limit(50);
      if (error) { console.error('Error fetching health metrics:', error); return []; }
      return data;
    },
  });

  // Fetch system_health for overall platform health
  const { data: systemHealth = [] } = useQuery({
    queryKey: ['system-health'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('system_health')
        .select('*')
        .order('checked_at', { ascending: false })
        .limit(10);
      if (error) { console.error('Error fetching system health:', error); return []; }
      return data;
    },
  });

  // Fetch service_configurations for resource overview
  const { data: services = [] } = useQuery({
    queryKey: ['service-configurations-resources'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('service_configurations')
        .select('*')
        .order('name');
      if (error) { console.error('Error fetching services:', error); return []; }
      return data;
    },
  });

  // Fetch service_status 
  const { data: serviceStatuses = [] } = useQuery({
    queryKey: ['service-status'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('service_status')
        .select('*')
        .order('service_name');
      if (error) { console.error('Error fetching service status:', error); return []; }
      return data;
    },
  });

  const latestHealth = systemHealth[0];
  const latestMetric = healthMetrics[0];

  // Compute aggregates from real data
  const avgCpu = healthMetrics.length > 0
    ? healthMetrics.reduce((sum, m) => sum + (m.cpu_usage || 0), 0) / healthMetrics.length
    : 0;
  const avgMemory = healthMetrics.length > 0
    ? healthMetrics.reduce((sum, m) => sum + (m.memory_usage || 0), 0) / healthMetrics.length
    : 0;
  const avgDisk = healthMetrics.length > 0
    ? healthMetrics.reduce((sum, m) => sum + (m.disk_usage || 0), 0) / healthMetrics.length
    : 0;

  const healthyServices = serviceStatuses.filter(s => s.status === 'operational' || s.status === 'healthy').length;
  const totalServices = serviceStatuses.length;

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'cpu': return <Cpu className="w-5 h-5" />;
      case 'memory': return <Server className="w-5 h-5" />;
      case 'storage': return <HardDrive className="w-5 h-5" />;
      case 'network': return <Network className="w-5 h-5" />;
      case 'database': return <Database className="w-5 h-5" />;
      default: return <Cloud className="w-5 h-5" />;
    }
  };

  const getUtilizationColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 75) return 'text-amber-600';
    if (percentage >= 50) return 'text-blue-600';
    return 'text-green-600';
  };

  const getProgressColor = (pct: number) => {
    if (pct >= 90) return 'bg-red-500';
    if (pct >= 75) return 'bg-amber-500';
    return '';
  };

  return (
    <>
      <Helmet>
        <title>Intelligent Resource Manager | Super Admin</title>
        <meta name="description" content="AI-powered resource optimization and cost management system" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Intelligent Resource Manager</h1>
            <p className="text-muted-foreground mt-2">
              Resource monitoring, service health, and system performance insights
            </p>
          </div>
          <Button
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['system-health-metrics'] });
              queryClient.invalidateQueries({ queryKey: ['system-health'] });
              queryClient.invalidateQueries({ queryKey: ['service-status'] });
            }}
            variant="outline"
          >
            <RefreshCw className="w-4 h-4 mr-2" /> Refresh Data
          </Button>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg CPU Usage</CardTitle>
              <Cpu className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getUtilizationColor(avgCpu)}`}>
                {avgCpu.toFixed(1)}%
              </div>
              <Progress value={avgCpu} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Memory</CardTitle>
              <Server className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getUtilizationColor(avgMemory)}`}>
                {avgMemory.toFixed(1)}%
              </div>
              <Progress value={avgMemory} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Disk Usage</CardTitle>
              <HardDrive className="h-4 w-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getUtilizationColor(avgDisk)}`}>
                {avgDisk.toFixed(1)}%
              </div>
              <Progress value={avgDisk} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Services Health</CardTitle>
              <Zap className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {healthyServices}/{totalServices}
              </div>
              <p className="text-xs text-muted-foreground">
                {totalServices > 0 ? `${((healthyServices / totalServices) * 100).toFixed(0)}% healthy` : 'No services'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Platform Health Banner */}
        {latestHealth && (
          <Card className="border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-full ${latestHealth.active_incidents > 0 ? 'bg-red-100 dark:bg-red-900/30' : 'bg-green-100 dark:bg-green-900/30'}`}>
                    {latestHealth.active_incidents > 0
                      ? <AlertTriangle className="h-5 w-5 text-red-600" />
                      : <CheckCircle className="h-5 w-5 text-green-600" />
                    }
                  </div>
                  <div>
                    <p className="font-medium">Platform Status</p>
                    <p className="text-sm text-muted-foreground">
                      Uptime: {latestHealth.uptime_percent}% · Response: {latestHealth.response_time_ms}ms · Load: {latestHealth.load_average} · Incidents: {latestHealth.active_incidents}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Checked: {format(new Date(latestHealth.checked_at), 'dd MMM HH:mm')}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <Tabs defaultValue="metrics" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="metrics">Health Metrics</TabsTrigger>
            <TabsTrigger value="services">Service Status</TabsTrigger>
            <TabsTrigger value="history">Health History</TabsTrigger>
          </TabsList>

          {/* Health Metrics Tab */}
          <TabsContent value="metrics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>System Health Metrics ({healthMetrics.length} records)</CardTitle>
                <CardDescription>Recent system health snapshots across workspaces</CardDescription>
              </CardHeader>
              <CardContent>
                {metricsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                  </div>
                ) : healthMetrics.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No health metrics recorded yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Recorded</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">CPU %</TableHead>
                          <TableHead className="text-right">Memory %</TableHead>
                          <TableHead className="text-right">Disk %</TableHead>
                          <TableHead className="text-right">Response (ms)</TableHead>
                          <TableHead className="text-right">Connections</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {healthMetrics.map((m) => (
                          <TableRow key={m.id}>
                            <TableCell>{format(new Date(m.recorded_at), 'dd MMM HH:mm')}</TableCell>
                            <TableCell>
                              <Badge variant={m.overall_status === 'healthy' ? 'default' : m.overall_status === 'degraded' ? 'secondary' : 'destructive'}>
                                {m.overall_status}
                              </Badge>
                            </TableCell>
                            <TableCell className={`text-right font-mono ${getUtilizationColor(m.cpu_usage || 0)}`}>
                              {m.cpu_usage?.toFixed(1) ?? '—'}%
                            </TableCell>
                            <TableCell className={`text-right font-mono ${getUtilizationColor(m.memory_usage || 0)}`}>
                              {m.memory_usage?.toFixed(1) ?? '—'}%
                            </TableCell>
                            <TableCell className={`text-right font-mono ${getUtilizationColor(m.disk_usage || 0)}`}>
                              {m.disk_usage?.toFixed(1) ?? '—'}%
                            </TableCell>
                            <TableCell className="text-right font-mono">{m.response_time ?? '—'}</TableCell>
                            <TableCell className="text-right">{m.active_connections ?? '—'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Service Status Tab */}
          <TabsContent value="services" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Service Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Service Status ({serviceStatuses.length})</CardTitle>
                  <CardDescription>Real-time status of monitored services</CardDescription>
                </CardHeader>
                <CardContent>
                  {serviceStatuses.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No services configured.</p>
                  ) : (
                    <div className="space-y-3">
                      {serviceStatuses.map((svc) => (
                        <div key={svc.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${
                              svc.status === 'operational' || svc.status === 'healthy' ? 'bg-green-500' :
                              svc.status === 'degraded' ? 'bg-amber-500' : 'bg-red-500'
                            }`} />
                            <span className="font-medium text-sm">{svc.service_name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{svc.status}</Badge>
                            {svc.last_checked && (
                              <span className="text-xs text-muted-foreground">
                                {format(new Date(svc.last_checked), 'HH:mm')}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Service Configurations */}
              <Card>
                <CardHeader>
                  <CardTitle>Service Configurations ({services.length})</CardTitle>
                  <CardDescription>Managed platform services</CardDescription>
                </CardHeader>
                <CardContent>
                  {services.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No configurations.</p>
                  ) : (
                    <div className="space-y-3">
                      {services.map((svc) => (
                        <div key={svc.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium text-sm">{svc.name}</p>
                            <p className="text-xs text-muted-foreground">{svc.category} · {svc.service_key}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={svc.is_enabled ? 'default' : 'secondary'}>
                              {svc.is_enabled ? 'Enabled' : 'Disabled'}
                            </Badge>
                            <Badge variant={svc.health_status === 'healthy' ? 'default' : 'destructive'}>
                              {svc.health_status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Health History Tab */}
          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Platform Health History ({systemHealth.length})</CardTitle>
                <CardDescription>Recent platform-wide health checks</CardDescription>
              </CardHeader>
              <CardContent>
                {systemHealth.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No health history available.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Checked At</TableHead>
                          <TableHead className="text-right">Uptime %</TableHead>
                          <TableHead className="text-right">Response (ms)</TableHead>
                          <TableHead className="text-right">Load Avg</TableHead>
                          <TableHead className="text-right">Incidents</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {systemHealth.map((h) => (
                          <TableRow key={h.id}>
                            <TableCell>{format(new Date(h.checked_at), 'dd MMM yyyy HH:mm')}</TableCell>
                            <TableCell className="text-right font-mono">{h.uptime_percent}%</TableCell>
                            <TableCell className="text-right font-mono">{h.response_time_ms}ms</TableCell>
                            <TableCell className="text-right font-mono">{h.load_average}</TableCell>
                            <TableCell className="text-right">
                              <Badge variant={h.active_incidents > 0 ? 'destructive' : 'default'}>
                                {h.active_incidents}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default IntelligentResourceManager;
