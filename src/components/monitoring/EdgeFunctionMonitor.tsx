import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Activity, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  Database, 
  Globe,
  RefreshCw,
  TrendingUp,
  Zap
} from 'lucide-react';
import { useRealTimeEdgeFunctions } from '@/hooks/useRealTimeEdgeFunctions';

interface EdgeFunction {
  name: string;
  status: 'healthy' | 'warning' | 'error' | 'offline';
  lastExecution: Date;
  executionCount: number;
  avgResponseTime: number;
  errorRate: number;
  description: string;
  category: 'api' | 'monitoring' | 'business' | 'auth' | 'integration';
}

const EdgeFunctionMonitor: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  // Use real-time edge function data
  const { 
    functions, 
    isLoading, 
    isRefreshing, 
    refreshFunctions, 
    summary, 
    getFunctionsByCategory,
    lastUpdated 
  } = useRealTimeEdgeFunctions();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600';
      case 'warning': return 'text-yellow-600';
      case 'error': return 'text-red-600';
      case 'offline': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning': return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'error': return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'offline': return <Clock className="h-4 w-4 text-gray-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'monitoring': return <Activity className="h-4 w-4" />;
      case 'api': return <Globe className="h-4 w-4" />;
      case 'business': return <TrendingUp className="h-4 w-4" />;
      case 'auth': return <CheckCircle className="h-4 w-4" />;
      case 'integration': return <Database className="h-4 w-4" />;
      default: return <Zap className="h-4 w-4" />;
    }
  };

  const filteredFunctions = getFunctionsByCategory(selectedCategory);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Edge Function Monitor</h2>
          <p className="text-muted-foreground">Real-time monitoring of serverless functions</p>
        </div>
        <Button onClick={refreshFunctions} disabled={isRefreshing}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          {isRefreshing ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Healthy Functions</p>
                <p className="text-2xl font-bold text-green-600">{summary.healthy}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Executions</p>
                <p className="text-2xl font-bold">{summary.totalExecutions.toLocaleString()}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Response</p>
                <p className="text-2xl font-bold">{summary.avgResponseTime}ms</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Issues</p>
                <p className="text-2xl font-bold text-red-600">{summary.error + summary.warning}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Function Categories */}
      <Tabs defaultValue="all" onValueChange={setSelectedCategory}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
          <TabsTrigger value="business">Business</TabsTrigger>
          <TabsTrigger value="api">API</TabsTrigger>
          <TabsTrigger value="auth">Auth</TabsTrigger>
          <TabsTrigger value="integration">Integration</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedCategory} className="space-y-4">
          <div className="grid gap-4">
            {filteredFunctions.map((func) => (
              <Card key={func.name}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getCategoryIcon(func.category)}
                      <div>
                        <CardTitle className="text-lg">{func.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">{func.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(func.status)}
                      <Badge variant="outline" className={getStatusColor(func.status)}>
                        {func.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Executions</p>
                      <p className="font-semibold">{func.executionCount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Avg Response</p>
                      <p className="font-semibold">{func.avgResponseTime}ms</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Error Rate</p>
                      <p className={`font-semibold ${func.errorRate > 5 ? 'text-red-600' : func.errorRate > 1 ? 'text-yellow-600' : 'text-green-600'}`}>
                        {func.errorRate.toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Last Execution</p>
                      <p className="font-semibold">{func.lastExecution.toLocaleTimeString()}</p>
                    </div>
                  </div>
                  
                  {func.status !== 'healthy' && (
                    <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2 text-sm">
                        <AlertCircle className="h-4 w-4" />
                        <span className="font-medium">
                          {func.status === 'warning' ? 'Performance degraded' : 'Function not responding'}
                        </span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EdgeFunctionMonitor;