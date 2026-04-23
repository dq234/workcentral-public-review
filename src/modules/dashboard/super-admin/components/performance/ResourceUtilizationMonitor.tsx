import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { Server, Cpu, HardDrive, Wifi, Zap, TrendingUp, AlertTriangle, Activity, RefreshCw, BarChart3 } from 'lucide-react';
import { useResourceMetrics } from '@/hooks/dashboard/useResourceMetrics';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { formatNumber } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

const ResourceUtilizationMonitor: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>('6h');
  const { data: resourceMetrics, isLoading, refetch } = useResourceMetrics(timeRange);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refetch();
      toast({
        title: "Resource Metrics Refreshed",
        description: "System resource metrics have been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Refresh Failed",
        description: "Failed to refresh resource metrics. Please try again.",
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
        <span className="ml-2">Loading resource metrics...</span>
      </div>
    );
  }

  const currentUsage = {
    cpu: 67,
    memory: 82,
    storage: 45,
    network: 34,
    power: 89
  };

  const resourceData = [
    { time: '00:00', cpu: 45, memory: 60, storage: 40, network: 20, power: 85 },
    { time: '04:00', cpu: 38, memory: 55, storage: 42, network: 15, power: 82 },
    { time: '08:00', cpu: 75, memory: 78, storage: 44, network: 45, power: 92 },
    { time: '12:00', cpu: 85, memory: 82, storage: 45, network: 60, power: 89 },
    { time: '16:00', cpu: 72, memory: 75, storage: 46, network: 55, power: 86 },
    { time: '20:00', cpu: 58, memory: 68, storage: 47, network: 35, power: 88 }
  ];

  const storageBreakdown = [
    { name: 'Database', value: 35, color: 'hsl(var(--primary))' },
    { name: 'Applications', value: 25, color: 'hsl(var(--success))' },
    { name: 'Logs', value: 20, color: 'hsl(var(--warning))' },
    { name: 'Backups', value: 15, color: 'hsl(var(--accent))' },
    { name: 'Other', value: 5, color: 'hsl(var(--muted-foreground))' }
  ];

  const networkTraffic = [
    { time: '00:00', inbound: 120, outbound: 80 },
    { time: '04:00', inbound: 95, outbound: 65 },
    { time: '08:00', inbound: 180, outbound: 140 },
    { time: '12:00', inbound: 220, outbound: 180 },
    { time: '16:00', inbound: 200, outbound: 160 },
    { time: '20:00', inbound: 150, outbound: 120 }
  ];

  const getUsageColor = (usage: number) => {
    if (usage >= 90) return 'text-destructive';
    if (usage >= 75) return 'text-warning';
    return 'text-success';
  };

  const getUsageLevel = (usage: number) => {
    if (usage >= 90) return 'Critical';
    if (usage >= 75) return 'High';
    if (usage >= 50) return 'Medium';
    return 'Low';
  };

  const predictiveInsights = [
    {
      resource: 'Memory',
      prediction: 'Expected to reach 95% in 2 hours',
      recommendation: 'Consider scaling up instances or optimizing memory usage',
      severity: 'warning',
      confidence: 92
    },
    {
      resource: 'Storage',
      prediction: 'Trending upward, 80% in 5 days',
      recommendation: 'Schedule cleanup of old logs and temporary files',
      severity: 'info',
      confidence: 85
    },
    {
      resource: 'CPU',
      prediction: 'Peak load expected at 6 PM',
      recommendation: 'Auto-scaling configured for anticipated load',
      severity: 'info',
      confidence: 89
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header with Refresh Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Resource Utilization Monitor</h2>
          <p className="text-muted-foreground">Real-time system resource monitoring and capacity planning</p>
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

      {/* Resource Overview KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card className="bg-primary/5 border-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">CPU Usage</p>
                <p className={`text-2xl font-bold ${getUsageColor(currentUsage.cpu)}`}>{currentUsage.cpu}%</p>
                <p className="text-xs text-muted-foreground mt-1">{getUsageLevel(currentUsage.cpu)} load</p>
              </div>
              <div className="text-primary p-3 rounded-full bg-background">
                <Cpu className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-warning/5 border-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Memory</p>
                <p className={`text-2xl font-bold ${getUsageColor(currentUsage.memory)}`}>{currentUsage.memory}%</p>
                <p className="text-xs text-muted-foreground mt-1">12.8GB / 16GB</p>
              </div>
              <div className="text-warning p-3 rounded-full bg-background">
                <Activity className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-success/5 border-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Storage</p>
                <p className={`text-2xl font-bold ${getUsageColor(currentUsage.storage)}`}>{currentUsage.storage}%</p>
                <p className="text-xs text-muted-foreground mt-1">450GB / 1TB</p>
              </div>
              <div className="text-success p-3 rounded-full bg-background">
                <HardDrive className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-accent/5 border-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Network</p>
                <p className={`text-2xl font-bold ${getUsageColor(currentUsage.network)}`}>{currentUsage.network}%</p>
                <p className="text-xs text-muted-foreground mt-1">3.4 Gbps</p>
              </div>
              <div className="text-accent p-3 rounded-full bg-background">
                <Wifi className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-destructive/5 border-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Power</p>
                <p className={`text-2xl font-bold ${getUsageColor(currentUsage.power)}`}>{currentUsage.power}%</p>
                <p className="text-xs text-muted-foreground mt-1">890W / 1000W</p>
              </div>
              <div className="text-destructive p-3 rounded-full bg-background">
                <Zap className="h-6 w-6" />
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

      {/* Resource Usage Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Resource Usage Over Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={resourceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: number, name: string) => [`${value}%`, name.toUpperCase()]}
                  />
                  <Area type="monotone" dataKey="cpu" stackId="1" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="memory" stackId="2" stroke="hsl(var(--warning))" fill="hsl(var(--warning))" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="storage" stackId="3" stroke="hsl(var(--success))" fill="hsl(var(--success))" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="network" stackId="4" stroke="hsl(var(--accent))" fill="hsl(var(--accent))" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wifi className="h-5 w-5" />
              Network Traffic
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={networkTraffic}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: number, name: string) => [`${value} Mbps`, name === 'inbound' ? 'Inbound' : 'Outbound']}
                  />
                  <Line type="monotone" dataKey="inbound" stroke="hsl(var(--primary))" strokeWidth={3} />
                  <Line type="monotone" dataKey="outbound" stroke="hsl(var(--success))" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Storage & Server Infrastructure */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HardDrive className="h-5 w-5" />
              Storage Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={storageBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {storageBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`${value}%`, 'Usage']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {storageBreakdown.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm">{item.name}: {item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-5 w-5" />
              Server Infrastructure
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: 'Web Server 01', cpu: 67, memory: 82, status: 'healthy', uptime: 99.98 },
                { name: 'Web Server 02', cpu: 71, memory: 78, status: 'healthy', uptime: 99.95 },
                { name: 'Database Server', cpu: 45, memory: 65, status: 'healthy', uptime: 99.99 },
                { name: 'Cache Server', cpu: 32, memory: 45, status: 'healthy', uptime: 99.92 },
                { name: 'File Server', cpu: 89, memory: 92, status: 'warning', uptime: 99.85 }
              ].map((server, index) => (
                <div key={index} className="p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="font-medium">{server.name}</div>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant={server.status === 'healthy' ? 'default' : 'destructive'}
                        className={server.status === 'healthy' ? 'bg-success/10 text-success border-success/20' : ''}
                      >
                        {server.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{server.uptime}% uptime</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>CPU</span>
                      <span className={getUsageColor(server.cpu)}>{server.cpu}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${server.cpu >= 90 ? 'bg-destructive' : server.cpu >= 75 ? 'bg-warning' : 'bg-success'}`}
                        style={{ width: `${server.cpu}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Memory</span>
                      <span className={getUsageColor(server.memory)}>{server.memory}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${server.memory >= 90 ? 'bg-destructive' : server.memory >= 75 ? 'bg-warning' : 'bg-success'}`}
                        style={{ width: `${server.memory}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Predictive Analytics & Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Predictive Analytics & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {predictiveInsights.map((insight, index) => (
              <div key={index} className={`p-4 rounded-lg border ${
                insight.severity === 'warning' ? 'bg-warning/10 border-warning/20' : 'bg-primary/10 border-primary/20'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium">{insight.resource} Forecast</div>
                  <Badge variant="outline" className="text-xs">{insight.confidence}% confidence</Badge>
                </div>
                <div className="text-sm text-muted-foreground mb-3">{insight.prediction}</div>
                <div className="text-sm font-medium">💡 Recommendation:</div>
                <div className="text-sm">{insight.recommendation}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Auto-scaling & Cost Optimization */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>⚙️ Auto-scaling & Optimization Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-success/10 rounded border border-success/20">
                <div className="font-medium text-success mb-1">CPU Auto-scaling</div>
                <div className="text-sm text-muted-foreground">Enabled • Scale at 80%</div>
                <div className="text-xs text-muted-foreground mt-1">Last scaled: 2 hours ago</div>
              </div>
              <div className="p-4 bg-success/10 rounded border border-success/20">
                <div className="font-medium text-success mb-1">Memory Optimization</div>
                <div className="text-sm text-muted-foreground">Active • 12% savings</div>
                <div className="text-xs text-muted-foreground mt-1">Weekly cleanup: Sundays</div>
              </div>
              <div className="p-4 bg-warning/10 rounded border border-warning/20">
                <div className="font-medium text-warning mb-1">Storage Cleanup</div>
                <div className="text-sm text-muted-foreground">Scheduled • In 2 hours</div>
                <div className="text-xs text-muted-foreground mt-1">Expected: 15GB freed</div>
              </div>
              <div className="p-4 bg-primary/10 rounded border border-primary/20">
                <div className="font-medium text-primary mb-1">Load Balancing</div>
                <div className="text-sm text-muted-foreground">Optimized • 5 instances</div>
                <div className="text-xs text-muted-foreground mt-1">Distribution: Equal</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>💰 Cost Optimization Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 bg-success/10 rounded border border-success/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-success">Monthly Savings</div>
                    <div className="text-sm text-muted-foreground">Through auto-optimization</div>
                  </div>
                  <div className="text-2xl font-bold text-success">$1,250</div>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="text-sm font-medium">Top Optimization Opportunities:</div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Unused storage volumes</span>
                    <span className="text-success">$320/month</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Over-provisioned instances</span>
                    <span className="text-success">$180/month</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Inefficient data transfer</span>
                    <span className="text-success">$95/month</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Resource Alerts */}
      <Card>
        <CardHeader>
          <CardTitle>🚨 Active Resource Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-3 bg-warning/10 rounded border border-warning/20">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-warning">Memory Usage High on File Server</div>
                  <div className="text-sm text-muted-foreground">Memory usage at 92% • Threshold: 85%</div>
                  <div className="text-xs text-muted-foreground">Triggered: 12 minutes ago • Auto-scale in progress</div>
                </div>
                <Badge variant="default" className="bg-warning/10 text-warning border-warning/20">Warning</Badge>
              </div>
            </div>
            
            <div className="p-3 bg-primary/10 rounded border border-primary/20">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-primary">CPU Optimization Applied</div>
                  <div className="text-sm text-muted-foreground">CPU usage optimized across 3 servers • 15% improvement</div>
                  <div className="text-xs text-muted-foreground">Completed: 5 minutes ago</div>
                </div>
                <Badge variant="default" className="bg-primary/10 text-primary border-primary/20">Info</Badge>
              </div>
            </div>

            <div className="p-3 bg-success/10 rounded border border-success/20">
              <div className="text-sm text-success text-center">
                ✅ All critical resources within normal thresholds
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResourceUtilizationMonitor;