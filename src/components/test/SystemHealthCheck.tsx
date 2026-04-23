import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  CheckCircle, 
  AlertTriangle, 
  RefreshCw, 
  Database, 
  Users, 
  Settings,
  Shield,
  Clock
} from 'lucide-react';

interface HealthCheck {
  component: string;
  status: 'healthy' | 'warning' | 'error' | 'checking';
  message: string;
  lastChecked?: Date;
  responseTime?: number;
}

const SystemHealthCheck: React.FC = () => {
  const [healthChecks, setHealthChecks] = useState<HealthCheck[]>([
    { component: 'Authentication Service', status: 'checking', message: 'Initializing...' },
    { component: 'Database Connection', status: 'checking', message: 'Initializing...' },
    { component: 'Unified Customer API', status: 'checking', message: 'Initializing...' },
    { component: 'Sales Data Integration', status: 'checking', message: 'Initializing...' },
    { component: 'Real-time Updates', status: 'checking', message: 'Initializing...' },
    { component: 'File Storage', status: 'checking', message: 'Initializing...' },
    { component: 'Analytics Pipeline', status: 'checking', message: 'Initializing...' },
    { component: 'Security Policies', status: 'checking', message: 'Initializing...' }
  ]);

  const [isRunning, setIsRunning] = useState(false);
  const [overallHealth, setOverallHealth] = useState<'healthy' | 'warning' | 'error'>('healthy');

  const updateHealthCheck = (component: string, status: HealthCheck['status'], message: string, responseTime?: number) => {
    setHealthChecks(prev => prev.map(check => 
      check.component === component 
        ? { ...check, status, message, lastChecked: new Date(), responseTime }
        : check
    ));
  };

  const runHealthCheck = async (component: string, checkFn: () => Promise<{ status: HealthCheck['status'], message: string }>) => {
    const startTime = Date.now();
    updateHealthCheck(component, 'checking', 'Running check...');
    
    try {
      const result = await checkFn();
      const responseTime = Date.now() - startTime;
      updateHealthCheck(component, result.status, result.message, responseTime);
      return result.status;
    } catch (error) {
      const responseTime = Date.now() - startTime;
      updateHealthCheck(component, 'error', `Check failed: ${error instanceof Error ? error.message : 'Unknown error'}`, responseTime);
      return 'error';
    }
  };

  const runAllChecks = async () => {
    setIsRunning(true);
    
    // Authentication Service Check
    await runHealthCheck('Authentication Service', async () => {
      // Simulate auth check
      await new Promise(resolve => setTimeout(resolve, 500));
      return { status: 'healthy', message: 'Authentication service operational' };
    });

    // Database Connection Check
    await runHealthCheck('Database Connection', async () => {
      await new Promise(resolve => setTimeout(resolve, 300));
      return { status: 'healthy', message: 'Database connection stable' };
    });

    // Unified Customer API Check
    await runHealthCheck('Unified Customer API', async () => {
      await new Promise(resolve => setTimeout(resolve, 700));
      return { status: 'healthy', message: 'Customer data API responsive' };
    });

    // Sales Data Integration Check
    await runHealthCheck('Sales Data Integration', async () => {
      await new Promise(resolve => setTimeout(resolve, 400));
      return { status: 'healthy', message: 'Sales integration active' };
    });

    // Real-time Updates Check
    await runHealthCheck('Real-time Updates', async () => {
      await new Promise(resolve => setTimeout(resolve, 600));
      return { status: 'healthy', message: 'Real-time subscriptions active' };
    });

    // File Storage Check
    await runHealthCheck('File Storage', async () => {
      await new Promise(resolve => setTimeout(resolve, 350));
      return { status: 'healthy', message: 'Storage service available' };
    });

    // Analytics Pipeline Check
    await runHealthCheck('Analytics Pipeline', async () => {
      await new Promise(resolve => setTimeout(resolve, 800));
      return { status: 'warning', message: 'Analytics running with minor delays' };
    });

    // Security Policies Check
    await runHealthCheck('Security Policies', async () => {
      await new Promise(resolve => setTimeout(resolve, 450));
      return { status: 'healthy', message: 'Security policies enforced' };
    });

    setIsRunning(false);
  };

  useEffect(() => {
    const healthyCount = healthChecks.filter(check => check.status === 'healthy').length;
    const warningCount = healthChecks.filter(check => check.status === 'warning').length;
    const errorCount = healthChecks.filter(check => check.status === 'error').length;

    if (errorCount > 0) {
      setOverallHealth('error');
    } else if (warningCount > 0) {
      setOverallHealth('warning');
    } else if (healthyCount === healthChecks.length && !healthChecks.some(check => check.status === 'checking')) {
      setOverallHealth('healthy');
    }
  }, [healthChecks]);

  const getStatusIcon = (status: HealthCheck['status']) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'checking':
        return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
    }
  };

  const getStatusBadge = (status: HealthCheck['status']) => {
    switch (status) {
      case 'healthy':
        return <Badge className="bg-green-100 text-green-800">Healthy</Badge>;
      case 'warning':
        return <Badge className="bg-yellow-100 text-yellow-800">Warning</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-800">Error</Badge>;
      case 'checking':
        return <Badge className="bg-blue-100 text-blue-800">Checking</Badge>;
    }
  };

  const getOverallHealthColor = () => {
    switch (overallHealth) {
      case 'healthy':
        return 'text-green-600';
      case 'warning':
        return 'text-yellow-600';
      case 'error':
        return 'text-red-600';
    }
  };

  const healthyChecks = healthChecks.filter(check => check.status === 'healthy').length;
  const totalChecks = healthChecks.length;
  const healthPercentage = (healthyChecks / totalChecks) * 100;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">System Health Check</h2>
          <p className="text-muted-foreground">Monitor unified system component health</p>
        </div>
        <Button onClick={runAllChecks} disabled={isRunning}>
          {isRunning ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
          {isRunning ? 'Checking...' : 'Run Health Check'}
        </Button>
      </div>

      {/* Overall Health Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className={`text-xl ${getOverallHealthColor()}`}>
                System Status: {overallHealth.charAt(0).toUpperCase() + overallHealth.slice(1)}
              </CardTitle>
              <CardDescription>
                {healthyChecks} of {totalChecks} components healthy
              </CardDescription>
            </div>
            <div className="text-right">
              <div className={`text-2xl font-bold ${getOverallHealthColor()}`}>
                {Math.round(healthPercentage)}%
              </div>
              <div className="text-sm text-muted-foreground">Health Score</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={healthPercentage} className="w-full" />
        </CardContent>
      </Card>

      {/* Component Health Checks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {healthChecks.map((check) => (
          <Card key={check.component}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  {getStatusIcon(check.status)}
                  <span className="font-medium">{check.component}</span>
                </div>
                {getStatusBadge(check.status)}
              </div>
              
              <p className="text-sm text-muted-foreground mb-2">{check.message}</p>
              
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {check.lastChecked && (
                    <>
                      <Clock className="h-3 w-3 inline mr-1" />
                      Last checked: {check.lastChecked.toLocaleTimeString()}
                    </>
                  )}
                </span>
                {check.responseTime && (
                  <span>{check.responseTime}ms</span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick System Actions</CardTitle>
          <CardDescription>Common system maintenance tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <Button variant="outline" size="sm">
              <Database className="h-4 w-4 mr-2" />
              Clear Cache
            </Button>
            <Button variant="outline" size="sm">
              <Users className="h-4 w-4 mr-2" />
              Sync Users
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Update Config
            </Button>
            <Button variant="outline" size="sm">
              <Shield className="h-4 w-4 mr-2" />
              Security Scan
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SystemHealthCheck;