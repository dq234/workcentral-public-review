import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Zap, Activity, Database, Globe, Cpu, MemoryStick } from 'lucide-react';
import { usePerformanceMonitor } from '@/hooks/usePerformanceOptimization';
import { useWebVitals } from '@/hooks/useWebVitals';
import { toast } from 'sonner';

export const PerformanceOptimizationPanel = () => {
  const { measurePerformance, measureAsyncPerformance } = usePerformanceMonitor();
  const [performanceData, setPerformanceData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [webVitals, setWebVitals] = useState<any[]>([]);

  useWebVitals((metric) => {
    setWebVitals(prev => [...prev.slice(-4), metric]);
  });

  useEffect(() => {
    loadPerformanceData();
  }, []);

  const loadPerformanceData = async () => {
    setLoading(true);
    try {
      await measureAsyncPerformance('loadPerformanceData', async () => {
        // Simulate performance data loading
        setPerformanceData({
          query_performance: { total_queries: 15432, avg_execution_time: 245, slow_queries: 3 },
          cache_performance: { hit_rate: 94, total_entries: 2543 }
        });
      });
    } catch (error) {
      console.error('Failed to load performance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const optimizeSystem = async () => {
    setOptimizing(true);
    try {
      await measureAsyncPerformance('optimizeSystem', async () => {
        // Simulate system optimization
        await new Promise(resolve => setTimeout(resolve, 2000));
      });
      await loadPerformanceData();
      toast.success('System optimization completed');
    } catch (error) {
      console.error('Optimization failed:', error);
      toast.error('Optimization failed');
    } finally {
      setOptimizing(false);
    }
  };

  const getVitalScore = (name: string, value: number) => {
    switch (name) {
      case 'LCP':
        return value <= 2500 ? 'good' : value <= 4000 ? 'needs-improvement' : 'poor';
      case 'FID':
        return value <= 100 ? 'good' : value <= 300 ? 'needs-improvement' : 'poor';
      case 'CLS':
        return value <= 0.1 ? 'good' : value <= 0.25 ? 'needs-improvement' : 'poor';
      default:
        return 'good';
    }
  };

  const getScoreColor = (rating: string) => {
    switch (rating) {
      case 'good': return 'bg-green-500';
      case 'needs-improvement': return 'bg-yellow-500';
      case 'poor': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Performance Score
            </CardTitle>
            <CardDescription>Overall application performance metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Performance Score</span>
                <span className="font-medium">92%</span>
              </div>
              <Progress value={92} className="h-2" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-blue-500" />
                  <span className="text-sm">Response Time</span>
                </div>
                <div className="text-2xl font-bold">145ms</div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Cache Hit Rate</span>
                </div>
                <div className="text-2xl font-bold">94%</div>
              </div>
            </div>
            
            <Button 
              onClick={optimizeSystem} 
              className="w-full" 
              disabled={optimizing || loading}
            >
              <Zap className="h-4 w-4 mr-2" />
              {optimizing ? 'Optimizing...' : 'Optimize System'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Core Web Vitals
            </CardTitle>
            <CardDescription>Real user performance metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {webVitals.slice(-3).map((vital, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="font-medium text-sm">{vital.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {vital.value.toFixed(vital.name === 'CLS' ? 3 : 0)}
                    {vital.name === 'CLS' ? '' : 'ms'}
                  </div>
                </div>
                <Badge 
                  variant="outline" 
                  className={`${getScoreColor(vital.rating)} text-white border-0`}
                >
                  {vital.rating.replace('-', ' ')}
                </Badge>
              </div>
            ))}
            
            {webVitals.length === 0 && (
              <div className="text-sm text-muted-foreground text-center py-4">
                Collecting web vitals data...
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cpu className="h-5 w-5" />
            System Resources
          </CardTitle>
          <CardDescription>Server and infrastructure performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-blue-500" />
                <span className="text-sm">CPU Usage</span>
              </div>
              <div className="space-y-1">
                <div className="text-2xl font-bold">45%</div>
                <Progress value={45} className="h-2" />
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <MemoryStick className="h-4 w-4 text-green-500" />
                <span className="text-sm">Memory</span>
              </div>
              <div className="space-y-1">
                <div className="text-2xl font-bold">62%</div>
                <Progress value={62} className="h-2" />
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-purple-500" />
                <span className="text-sm">Database</span>
              </div>
              <div className="space-y-1">
                <div className="text-2xl font-bold">38%</div>
                <Progress value={38} className="h-2" />
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-orange-500" />
                <span className="text-sm">Network</span>
              </div>
              <div className="space-y-1">
                <div className="text-2xl font-bold">23%</div>
                <Progress value={23} className="h-2" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {performanceData && (
        <Card>
          <CardHeader>
            <CardTitle>Query Performance</CardTitle>
            <CardDescription>Database query optimization insights</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Total Queries</div>
                <div className="text-2xl font-bold">
                  {performanceData.query_performance?.total_queries || 0}
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Avg Execution Time</div>
                <div className="text-2xl font-bold">
                  {performanceData.query_performance?.avg_execution_time?.toFixed(2) || 0}ms
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Slow Queries</div>
                <div className="text-2xl font-bold">
                  {performanceData.query_performance?.slow_queries || 0}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};