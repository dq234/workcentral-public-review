
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, AlertCircle, XCircle, Activity, Database, Wifi } from 'lucide-react';

interface HealthCheck {
  name: string;
  status: 'healthy' | 'warning' | 'error';
  message: string;
  lastChecked: string;
  responseTime?: number;
}

export const SystemHealth: React.FC = () => {
  const [healthChecks, setHealthChecks] = useState<HealthCheck[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const performHealthChecks = async () => {
      setLoading(true);
      
      // Simulate health checks
      const checks: HealthCheck[] = [
        {
          name: 'Application Status',
          status: 'healthy',
          message: 'All systems operational',
          lastChecked: new Date().toISOString(),
          responseTime: 45
        },
        {
          name: 'Authentication Service',
          status: 'healthy',
          message: 'Auth service responding normally',
          lastChecked: new Date().toISOString(),
          responseTime: 120
        },
        {
          name: 'Database Connection',
          status: 'warning',
          message: 'Slower than usual response times',
          lastChecked: new Date().toISOString(),
          responseTime: 890
        },
        {
          name: 'External APIs',
          status: 'healthy',
          message: 'All external services available',
          lastChecked: new Date().toISOString(),
          responseTime: 230
        }
      ];
      
      setHealthChecks(checks);
      setLoading(false);
    };

    performHealthChecks();
    const interval = setInterval(performHealthChecks, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Activity className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      healthy: 'default',
      warning: 'secondary',
      error: 'destructive'
    } as const;
    
    return <Badge variant={variants[status as keyof typeof variants] || 'outline'}>{status}</Badge>;
  };

  const overallHealth = healthChecks.every(check => check.status === 'healthy') ? 'healthy' :
                       healthChecks.some(check => check.status === 'error') ? 'error' : 'warning';

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">
          <Activity className="h-8 w-8 animate-pulse mx-auto mb-4" />
          <p>Performing health checks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">System Health</h1>
        <p className="text-muted-foreground">Monitor application health and performance metrics</p>
      </div>

      <div className="mb-6">
        <Alert className={`border-${overallHealth === 'healthy' ? 'green' : overallHealth === 'warning' ? 'yellow' : 'red'}-200`}>
          <div className="flex items-center gap-2">
            {getStatusIcon(overallHealth)}
            <AlertDescription>
              System Status: <strong>{overallHealth.toUpperCase()}</strong>
              {overallHealth === 'healthy' && ' - All systems operating normally'}
              {overallHealth === 'warning' && ' - Some components need attention'}
              {overallHealth === 'error' && ' - Critical issues detected'}
            </AlertDescription>
          </div>
        </Alert>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {healthChecks.map((check) => (
          <Card key={check.name}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {check.name === 'Database Connection' && <Database className="h-5 w-5" />}
                  {check.name === 'External APIs' && <Wifi className="h-5 w-5" />}
                  {check.name !== 'Database Connection' && check.name !== 'External APIs' && <Activity className="h-5 w-5" />}
                  {check.name}
                </CardTitle>
                {getStatusBadge(check.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                {getStatusIcon(check.status)}
                <span className="text-sm">{check.message}</span>
              </div>
              
              {check.responseTime && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Response Time</span>
                    <span>{check.responseTime}ms</span>
                  </div>
                  <Progress 
                    value={Math.min((check.responseTime / 1000) * 100, 100)} 
                    className="h-2"
                  />
                </div>
              )}
              
              <p className="text-xs text-muted-foreground">
                Last checked: {new Date(check.lastChecked).toLocaleTimeString()}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
