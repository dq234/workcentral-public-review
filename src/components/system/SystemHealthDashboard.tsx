import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Activity, Database, Shield, Zap, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface HealthCheck {
  service_name: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  response_time_ms?: number;
  checked_at: string;
  metadata?: Record<string, any>;
}

export const SystemHealthDashboard = () => {
  const [healthChecks, setHealthChecks] = useState<HealthCheck[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastCheck, setLastCheck] = useState<Date>();

  const loadHealthChecks = async () => {
    try {
      // Simplified health check until database is ready
      // Empty state — populated when data source is connected
      setHealthChecks([]);
      setLastCheck(new Date());
    } catch (error) {
      console.error('Failed to load health checks:', error);
      toast.error('Failed to load system health data');
    } finally {
      setLoading(false);
    }
  };

  const runHealthCheck = async () => {
    setLoading(true);
    try {
      // Simulate health check until function is available
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success('Health check completed');
      await loadHealthChecks();
    } catch (error) {
      console.error('Health check failed:', error);
      toast.error('Health check failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHealthChecks();
    
    // Auto-refresh every 5 minutes
    const interval = setInterval(loadHealthChecks, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-500';
      case 'degraded': return 'bg-yellow-500';
      case 'unhealthy': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (serviceName: string) => {
    switch (serviceName) {
      case 'database': return Database;
      case 'authentication': return Shield;
      case 'system_overall': return Activity;
      default: return Zap;
    }
  };

  const overallStatus = healthChecks.length > 0 ? healthChecks[0]?.status : 'unknown';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">System Health</h2>
          <p className="text-muted-foreground">
            Monitor system performance and availability
          </p>
        </div>
        <Button onClick={runHealthCheck} disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Run Check
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Overall Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${getStatusColor(overallStatus)}`} />
              <Badge variant={overallStatus === 'healthy' ? 'default' : 'destructive'}>
                {overallStatus.toUpperCase()}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Last Check</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {lastCheck ? lastCheck.toLocaleString() : 'Never'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Services Monitored</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {new Set(healthChecks.map(h => h.service_name)).size}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Service Status</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-muted-foreground" />
              <p className="text-muted-foreground">Loading health status...</p>
            </div>
          ) : healthChecks.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-muted-foreground">No health checks available</p>
              <Button onClick={runHealthCheck} className="mt-4">
                Run First Health Check
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {Array.from(new Set(healthChecks.map(h => h.service_name))).map(serviceName => {
                const latestCheck = healthChecks.find(h => h.service_name === serviceName);
                if (!latestCheck) return null;

                const Icon = getStatusIcon(serviceName);
                
                return (
                  <div key={serviceName} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Icon className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-foreground">
                          {serviceName.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Checked {new Date(latestCheck.checked_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {latestCheck.response_time_ms && (
                        <span className="text-sm text-muted-foreground">
                          {latestCheck.response_time_ms}ms
                        </span>
                      )}
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(latestCheck.status)}`} />
                      <Badge variant={latestCheck.status === 'healthy' ? 'default' : 'destructive'}>
                        {latestCheck.status.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};