import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { 
  Zap, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Database, 
  Server, 
  Globe,
  Cpu,
  MemoryStick,
  HardDrive,
  Play,
  Pause,
  Settings,
  Lightbulb,
  ArrowUp,
  ArrowDown,
  Monitor
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface OptimizationRecommendation {
  id: string;
  category: 'database' | 'api' | 'frontend' | 'caching' | 'infrastructure';
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  effort: 'low' | 'medium' | 'high';
  estimatedImprovement: string;
  status: 'pending' | 'in_progress' | 'completed' | 'dismissed';
  automated: boolean;
}

interface PerformanceMetric {
  name: string;
  current: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  category: string;
}

const PerformanceOptimizationHub: React.FC = () => {
  const [recommendations, setRecommendations] = useState<OptimizationRecommendation[]>([]);
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [optimizationInProgress, setOptimizationInProgress] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Mock data - in real implementation, this would come from performance analysis
  useEffect(() => {
    setRecommendations([
      {
        id: '1',
        category: 'database',
        title: 'Optimize Slow Query Performance',
        description: 'Add composite index on (user_id, created_at) for notifications table',
        impact: 'high',
        effort: 'low',
        estimatedImprovement: '40% faster queries',
        status: 'pending',
        automated: true
      },
      {
        id: '2',
        category: 'api',
        title: 'Implement Response Caching',
        description: 'Add Redis caching for frequently accessed endpoints',
        impact: 'high',
        effort: 'medium',
        estimatedImprovement: '60% reduced response time',
        status: 'pending',
        automated: false
      },
      {
        id: '3',
        category: 'frontend',
        title: 'Optimize Bundle Size',
        description: 'Implement code splitting for dashboard components',
        impact: 'medium',
        effort: 'medium',
        estimatedImprovement: '25% faster page loads',
        status: 'in_progress',
        automated: false
      },
      {
        id: '4',
        category: 'infrastructure',
        title: 'Auto-scale Compute Resources',
        description: 'Enable automatic scaling based on CPU/memory usage',
        impact: 'high',
        effort: 'low',
        estimatedImprovement: '30% cost reduction',
        status: 'pending',
        automated: true
      },
      {
        id: '5',
        category: 'caching',
        title: 'CDN Image Optimization',
        description: 'Implement automatic image compression and WebP conversion',
        impact: 'medium',
        effort: 'low',
        estimatedImprovement: '50% faster image loads',
        status: 'completed',
        automated: true
      }
    ]);

    setMetrics([
      {
        name: 'Database Query Time',
        current: 45,
        target: 25,
        unit: 'ms',
        trend: 'down',
        category: 'database'
      },
      {
        name: 'API Response Time',
        current: 120,
        target: 80,
        unit: 'ms',
        trend: 'stable',
        category: 'api'
      },
      {
        name: 'Page Load Time',
        current: 2.8,
        target: 2.0,
        unit: 's',
        trend: 'down',
        category: 'frontend'
      },
      {
        name: 'CPU Utilization',
        current: 65,
        target: 50,
        unit: '%',
        trend: 'up',
        category: 'infrastructure'
      },
      {
        name: 'Memory Usage',
        current: 72,
        target: 60,
        unit: '%',
        trend: 'stable',
        category: 'infrastructure'
      },
      {
        name: 'Cache Hit Rate',
        current: 85,
        target: 95,
        unit: '%',
        trend: 'up',
        category: 'caching'
      }
    ]);
  }, []);

  const handleApplyOptimization = async (recommendationId: string) => {
    const recommendation = recommendations.find(r => r.id === recommendationId);
    if (!recommendation) return;

    setOptimizationInProgress(true);
    
    try {
      // Update status to in_progress
      setRecommendations(prev => 
        prev.map(r => 
          r.id === recommendationId 
            ? { ...r, status: 'in_progress' as const }
            : r
        )
      );

      // Simulate optimization process
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Log the optimization attempt
      await supabase.rpc('log_activity', {
        p_user_id: (await supabase.auth.getUser()).data.user?.id,
        p_activity_type: 'performance_optimization',
        p_description: `Applied optimization: ${recommendation.title}`,
        p_metadata: {
          recommendation_id: recommendationId,
          category: recommendation.category,
          estimated_improvement: recommendation.estimatedImprovement
        }
      });

      // Mark as completed
      setRecommendations(prev => 
        prev.map(r => 
          r.id === recommendationId 
            ? { ...r, status: 'completed' as const }
            : r
        )
      );

      toast.success(`Optimization applied: ${recommendation.title}`);
    } catch (error) {
      console.error('Optimization error:', error);
      toast.error('Failed to apply optimization');
      
      // Revert status
      setRecommendations(prev => 
        prev.map(r => 
          r.id === recommendationId 
            ? { ...r, status: 'pending' as const }
            : r
        )
      );
    } finally {
      setOptimizationInProgress(false);
    }
  };

  const handleDismissRecommendation = (recommendationId: string) => {
    setRecommendations(prev => 
      prev.map(r => 
        r.id === recommendationId 
          ? { ...r, status: 'dismissed' as const }
          : r
      )
    );
    toast.info('Recommendation dismissed');
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'default';
      default: return 'outline';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'database': return <Database className="h-4 w-4" />;
      case 'api': return <Globe className="h-4 w-4" />;
      case 'frontend': return <Monitor className="h-4 w-4" />;
      case 'infrastructure': return <Server className="h-4 w-4" />;
      case 'caching': return <MemoryStick className="h-4 w-4" />;
      default: return <Zap className="h-4 w-4" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-red-500" />;
      case 'stable': return <Target className="h-4 w-4 text-gray-500" />;
      default: return <Target className="h-4 w-4 text-gray-500" />;
    }
  };

  const filteredRecommendations = selectedCategory === 'all' 
    ? recommendations 
    : recommendations.filter(r => r.category === selectedCategory);

  const completedOptimizations = recommendations.filter(r => r.status === 'completed').length;
  const totalOptimizations = recommendations.length;
  const optimizationProgress = (completedOptimizations / totalOptimizations) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Enhanced Header Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-primary/20 via-primary/10 to-background border-b">
        <div className="absolute inset-0 bg-grid-white/10 bg-grid-16 [mask-image:radial-gradient(white,transparent_85%)]" />
        <div className="relative p-8">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text">
                    Performance Optimization
                  </h1>
                  <p className="text-muted-foreground">
                    Automated optimization recommendations and performance improvements
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="flex items-center gap-2 px-3 py-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="font-medium">{completedOptimizations}/{totalOptimizations} Applied</span>
              </Badge>
              <Badge variant="secondary" className="px-3 py-2">
                <TrendingUp className="h-4 w-4 mr-2" />
                {Math.round(optimizationProgress)}% Complete
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="p-8 space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 dark:text-blue-400 text-sm font-medium">Overall Progress</p>
                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{Math.round(optimizationProgress)}%</p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900/40 rounded-full">
                  <Lightbulb className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <Progress value={optimizationProgress} className="h-2 mt-4" />
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 dark:text-green-400 text-sm font-medium">Completed</p>
                  <p className="text-2xl font-bold text-green-700 dark:text-green-300">{completedOptimizations}</p>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-900/40 rounded-full">
                  <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/20 dark:to-orange-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-600 dark:text-orange-400 text-sm font-medium">Pending</p>
                  <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                    {recommendations.filter(r => r.status === 'pending').length}
                  </p>
                </div>
                <div className="p-3 bg-orange-100 dark:bg-orange-900/40 rounded-full">
                  <Clock className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-600 dark:text-purple-400 text-sm font-medium">Auto-Optimizable</p>
                  <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                    {recommendations.filter(r => r.automated).length}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-900/40 rounded-full">
                  <Settings className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Key Performance Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {metrics.map((metric, index) => (
              <div key={index} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium">{metric.name}</div>
                  {getTrendIcon(metric.trend)}
                </div>
                <div className="text-2xl font-bold mb-2">
                  {metric.current}{metric.unit}
                </div>
                <div className="text-sm text-muted-foreground">
                  Target: {metric.target}{metric.unit}
                </div>
                <Progress 
                  value={(metric.current / metric.target) * 100} 
                  className="h-2 mt-2"
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Optimization Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Optimization Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="space-y-4">
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="database">Database</TabsTrigger>
              <TabsTrigger value="api">API</TabsTrigger>
              <TabsTrigger value="frontend">Frontend</TabsTrigger>
              <TabsTrigger value="infrastructure">Infrastructure</TabsTrigger>
              <TabsTrigger value="caching">Caching</TabsTrigger>
            </TabsList>

            <ScrollArea className="h-[400px]">
              <div className="space-y-4">
                {filteredRecommendations.map((recommendation) => (
                  <div
                    key={recommendation.id}
                    className="p-4 border rounded-lg"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getCategoryIcon(recommendation.category)}
                          <h3 className="font-semibold">{recommendation.title}</h3>
                          {recommendation.automated && (
                            <Badge variant="outline" className="text-xs">
                              <Settings className="h-3 w-3 mr-1" />
                              Auto
                            </Badge>
                          )}
                        </div>
                        <p className="text-muted-foreground mb-3">
                          {recommendation.description}
                        </p>
                        <div className="flex items-center gap-4 mb-3">
                          <div className="flex items-center gap-1">
                            <span className="text-sm">Impact:</span>
                            <Badge variant={getImpactColor(recommendation.impact)}>
                              {recommendation.impact}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-sm">Effort:</span>
                            <Badge variant={getEffortColor(recommendation.effort)}>
                              {recommendation.effort}
                            </Badge>
                          </div>
                          <div className="text-sm text-green-600">
                            {recommendation.estimatedImprovement}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        {recommendation.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleApplyOptimization(recommendation.id)}
                              disabled={optimizationInProgress}
                            >
                              <Play className="h-4 w-4 mr-1" />
                              Apply
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDismissRecommendation(recommendation.id)}
                            >
                              Dismiss
                            </Button>
                          </>
                        )}
                        {recommendation.status === 'in_progress' && (
                          <Badge variant="secondary">
                            <Clock className="h-3 w-3 mr-1" />
                            In Progress
                          </Badge>
                        )}
                        {recommendation.status === 'completed' && (
                          <Badge variant="default">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Completed
                          </Badge>
                        )}
                        {recommendation.status === 'dismissed' && (
                          <Badge variant="outline">
                            Dismissed
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </Tabs>
        </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PerformanceOptimizationHub;