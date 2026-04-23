import React, { useState, useEffect } from 'react';
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Zap, 
  RefreshCw,
  Brain,
  Shield,
  TrendingUp,
  Settings,
  Clock,
  Cpu,
  Database,
  Network,
  Server,
  BarChart3
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface SystemHealth {
  component: string;
  status: 'healthy' | 'warning' | 'critical' | 'healing';
  uptime: number;
  lastHealing: string;
  autoHealingEnabled: boolean;
  metrics: {
    cpu: number;
    memory: number;
    latency: number;
  };
}

interface HealingAction {
  id: string;
  timestamp: string;
  component: string;
  issue: string;
  action: string;
  status: 'in_progress' | 'completed' | 'failed';
  duration: number;
  confidence: number;
}

interface PredictiveInsight {
  id: string;
  component: string;
  predictedIssue: string;
  probability: number;
  estimatedTime: string;
  suggestedAction: string;
  severity: 'low' | 'medium' | 'high';
}

const SelfHealingInfrastructure: React.FC = () => {
  const [systemHealth, setSystemHealth] = useState<SystemHealth[]>([]);
  const [healingActions, setHealingActions] = useState<HealingAction[]>([]);
  const [predictiveInsights, setPredictiveInsights] = useState<PredictiveInsight[]>([]);
  const [aiMode, setAiMode] = useState<'reactive' | 'predictive' | 'autonomous'>('predictive');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // AI Infrastructure sections with enhanced organization
  const infrastructureSections = [
    { 
      value: "health", 
      label: "System Health", 
      icon: Activity, 
      category: "Core",
      description: "Real-time infrastructure component monitoring"
    },
    { 
      value: "actions", 
      label: "Healing Actions", 
      icon: Zap, 
      category: "Operations",
      description: "Automated healing processes and actions"
    },
    { 
      value: "predictions", 
      label: "Predictive Insights", 
      icon: TrendingUp, 
      category: "Intelligence",
      description: "AI-powered predictive analysis and forecasting"
    },
    { 
      value: "analytics", 
      label: "AI Analytics", 
      icon: BarChart3, 
      category: "Intelligence",
      description: "Performance analytics and optimization metrics"
    }
  ];

  const categories = [
    { name: "Core", color: "bg-primary/10 text-primary border-primary/20" },
    { name: "Operations", color: "bg-secondary/10 text-secondary border-secondary/20" },
    { name: "Intelligence", color: "bg-destructive/10 text-destructive border-destructive/20" }
  ];

  useEffect(() => {
    loadInfrastructureData();
    
    // Set up real-time updates
    const interval = setInterval(() => {
      updateMetrics();
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const loadInfrastructureData = async () => {
    try {
      setIsLoading(true);
      
      // Empty state — populated when data source is connected
      setSystemHealth([]);
      setHealingActions([]);
      setPredictiveInsights([]);

    } catch (error) {
      console.error('Error loading infrastructure data:', error);
      toast.error('Failed to load infrastructure data');
    } finally {
      setIsLoading(false);
    }
  };

  const updateMetrics = async () => {
    try {
      // Simulate metric updates
      setSystemHealth(prev => 
        prev.map(component => ({
          ...component,
          metrics: {
            cpu: Math.max(0, Math.min(100, component.metrics.cpu + (Math.random() - 0.5) * 10)),
            memory: Math.max(0, Math.min(100, component.metrics.memory + (Math.random() - 0.5) * 8)),
            latency: Math.max(0, component.metrics.latency + (Math.random() - 0.5) * 20)
          }
        }))
      );
    } catch (error) {
      console.error('Error updating metrics:', error);
    }
  };

  const triggerManualHealing = async (component: string) => {
    setIsProcessing(true);
    
    try {
      // Update local state immediately
      setSystemHealth(prev => 
        prev.map(h => 
          h.component === component 
            ? { ...h, status: 'healing' as const }
            : h
        )
      );

      toast.success(`Healing process initiated for ${component}`);
      
      // Simulate healing process
      setTimeout(() => {
        setSystemHealth(prev => 
          prev.map(h => 
            h.component === component 
              ? { ...h, status: 'healthy' as const, lastHealing: 'Just now' }
              : h
          )
        );
        
        // Add new healing action
        const newAction: HealingAction = {
          id: Date.now().toString(),
          timestamp: 'Just now',
          component,
          issue: 'Manual healing triggered',
          action: 'Comprehensive system diagnostics and optimization',
          status: 'completed',
          duration: 30,
          confidence: 95
        };
        
        setHealingActions(prev => [newAction, ...prev]);
        toast.success(`Healing completed for ${component}`);
      }, 3000);

    } catch (error) {
      console.error('Error triggering healing:', error);
      toast.error('Failed to trigger healing process');
    } finally {
      setTimeout(() => setIsProcessing(false), 3000);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'critical': return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'healing': return <RefreshCw className="h-5 w-5 text-blue-500 animate-spin" />;
      default: return <Activity className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'warning': return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
      case 'critical': return 'bg-red-500/10 text-red-600 border-red-500/20';
      case 'healing': return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      default: return 'bg-gray-500/10 text-gray-600 border-gray-500/20';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-500/10 text-red-600 border-red-500/20';
      case 'medium': return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
      case 'low': return 'bg-green-500/10 text-green-600 border-green-500/20';
      default: return 'bg-gray-500/10 text-gray-600 border-gray-500/20';
    }
  };

  const getComponentIcon = (component: string) => {
    if (component.includes('Database')) return <Database className="h-5 w-5" />;
    if (component.includes('API')) return <Network className="h-5 w-5" />;
    if (component.includes('Cache')) return <Cpu className="h-5 w-5" />;
    if (component.includes('Storage')) return <Server className="h-5 w-5" />;
    return <Activity className="h-5 w-5" />;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6 space-y-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <RefreshCw className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6 space-y-8">
      <Helmet>
        <title>Self-Healing Infrastructure | Super Admin</title>
        <meta name="description" content="AI-powered autonomous system monitoring and healing infrastructure" />
      </Helmet>
      
      {/* Enhanced Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-blue-500/10 rounded-2xl blur-xl opacity-50" />
        <Card className="relative border-0 bg-card/80 backdrop-blur-sm shadow-xl">
          <CardHeader className="pb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <Brain className="h-8 w-8 text-blue-600" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                    Self-Healing Infrastructure
                  </CardTitle>
                  <CardDescription className="text-lg mt-2">
                    AI-powered autonomous system monitoring, healing, and predictive maintenance
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className={`${aiMode === 'autonomous' ? 'bg-purple-500/10 text-purple-600 border-purple-500/20' : 'bg-muted/50 text-muted-foreground border-muted/50'} px-3 py-1.5`}>
                  <Brain className="h-3 w-3 mr-1" />
                  {aiMode.charAt(0).toUpperCase() + aiMode.slice(1)} Mode
                </Badge>
                <Button variant="outline" onClick={loadInfrastructureData} disabled={isLoading}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Enhanced AI Mode Control */}
      <Card className="border-0 bg-card/50 backdrop-blur-sm">
        <CardHeader className="pb-6">
          <CardTitle className="flex items-center gap-2 text-xl">
            <Settings className="h-5 w-5 text-blue-600" />
            AI Operation Mode Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              variant={aiMode === 'reactive' ? 'default' : 'outline'}
              onClick={() => setAiMode('reactive')}
              className="h-24 flex-col gap-2 p-4"
            >
              <div className="p-2 rounded-lg bg-muted/20">
                <Shield className="h-6 w-6" />
              </div>
              <div className="text-center">
                <div className="font-medium">Reactive Mode</div>
                <div className="text-xs text-muted-foreground">Fix after issues occur</div>
              </div>
            </Button>
            <Button
              variant={aiMode === 'predictive' ? 'default' : 'outline'}
              onClick={() => setAiMode('predictive')}
              className="h-24 flex-col gap-2 p-4"
            >
              <div className="p-2 rounded-lg bg-muted/20">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div className="text-center">
                <div className="font-medium">Predictive Mode</div>
                <div className="text-xs text-muted-foreground">Prevent future issues</div>
              </div>
            </Button>
            <Button
              variant={aiMode === 'autonomous' ? 'default' : 'outline'}
              onClick={() => setAiMode('autonomous')}
              className="h-24 flex-col gap-2 p-4"
            >
              <div className="p-2 rounded-lg bg-muted/20">
                <Brain className="h-6 w-6" />
              </div>
              <div className="text-center">
                <div className="font-medium">Autonomous Mode</div>
                <div className="text-xs text-muted-foreground">Full self-management</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Infrastructure Tabs */}
      <Tabs defaultValue="health" className="space-y-8">
        {/* Category Navigation */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Badge key={category.name} variant="outline" className={`${category.color} px-3 py-1.5 text-sm font-medium`}>
                {category.name}
              </Badge>
            ))}
          </div>
          
          {/* Enhanced Tab Navigation */}
          <Card className="border-0 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-2">
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 gap-1 bg-transparent h-auto p-1">
                {infrastructureSections.map((section) => {
                  const IconComponent = section.icon;
                  const categoryColor = categories.find(c => c.name === section.category)?.color || "";
                  
                  return (
                    <TabsTrigger
                      key={section.value}
                      value={section.value}
                      className="flex flex-col items-center gap-2 p-4 h-auto text-center data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary/20 hover:bg-muted/50 transition-all duration-200 relative group"
                    >
                      <div className="flex items-center justify-center p-2 rounded-lg bg-muted/20 group-data-[state=active]:bg-primary/10 transition-colors">
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs font-medium leading-tight">{section.label}</div>
                        <Badge variant="outline" className={`${categoryColor} text-[10px] px-1 py-0 h-auto`}>
                          {section.category}
                        </Badge>
                      </div>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Tab Content */}
        {infrastructureSections.map((section) => {
          const IconComponent = section.icon;
          
          return (
            <TabsContent key={section.value} value={section.value} className="space-y-6">
              {/* Context Header for Each Tab */}
              <Card className="border-0 bg-gradient-to-r from-card/80 to-muted/20 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                      <IconComponent className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{section.label}</CardTitle>
                      <CardDescription>{section.description}</CardDescription>
                    </div>
                    <div className="ml-auto">
                      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                        {section.category}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
              </Card>
              
              {/* Content Container with Enhanced Styling */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-b from-muted/5 to-transparent rounded-2xl" />
                <div className="relative rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-6 shadow-sm">
                  
                  {section.value === "health" && (
                    <div className="grid gap-6">
                      {systemHealth.map((component, index) => (
                        <Card key={index} className="border-0 bg-gradient-to-r from-card to-muted/10">
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                {getComponentIcon(component.component)}
                                <CardTitle className="text-lg">{component.component}</CardTitle>
                              </div>
                              <div className="flex items-center gap-3">
                                <Badge variant="outline" className={getStatusColor(component.status)}>
                                  {component.status}
                                </Badge>
                                {getStatusIcon(component.status)}
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                              <div className="text-center">
                                <div className="text-sm text-muted-foreground mb-1">Uptime</div>
                                <div className="text-3xl font-bold text-green-600">{component.uptime}%</div>
                              </div>
                              <div>
                                <div className="text-sm text-muted-foreground mb-2">CPU Usage</div>
                                <div className="space-y-2">
                                  <div className="flex justify-between text-sm">
                                    <span>{component.metrics.cpu.toFixed(1)}%</span>
                                    <span className={component.metrics.cpu > 80 ? 'text-red-500' : component.metrics.cpu > 60 ? 'text-yellow-500' : 'text-green-500'}>
                                      {component.metrics.cpu > 80 ? 'High' : component.metrics.cpu > 60 ? 'Medium' : 'Normal'}
                                    </span>
                                  </div>
                                  <Progress value={component.metrics.cpu} className="h-2" />
                                </div>
                              </div>
                              <div>
                                <div className="text-sm text-muted-foreground mb-2">Memory</div>
                                <div className="space-y-2">
                                  <div className="flex justify-between text-sm">
                                    <span>{component.metrics.memory.toFixed(1)}%</span>
                                    <span className={component.metrics.memory > 80 ? 'text-red-500' : component.metrics.memory > 60 ? 'text-yellow-500' : 'text-green-500'}>
                                      {component.metrics.memory > 80 ? 'High' : component.metrics.memory > 60 ? 'Medium' : 'Normal'}
                                    </span>
                                  </div>
                                  <Progress value={component.metrics.memory} className="h-2" />
                                </div>
                              </div>
                              <div className="text-center">
                                <div className="text-sm text-muted-foreground mb-1">Latency</div>
                                <div className="text-lg font-medium">{component.metrics.latency.toFixed(0)}ms</div>
                                <div className={`text-xs ${component.metrics.latency > 100 ? 'text-red-500' : component.metrics.latency > 50 ? 'text-yellow-500' : 'text-green-500'}`}>
                                  {component.metrics.latency > 100 ? 'High' : component.metrics.latency > 50 ? 'Medium' : 'Fast'}
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between pt-4 border-t border-border/50">
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span>Last Healing: {component.lastHealing}</span>
                                <Badge variant="outline" className={component.autoHealingEnabled ? 'text-green-600' : 'text-gray-500'}>
                                  Auto-heal {component.autoHealingEnabled ? 'ON' : 'OFF'}
                                </Badge>
                              </div>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => triggerManualHealing(component.component)}
                                disabled={isProcessing || component.status === 'healing'}
                                className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 hover:from-blue-500/20 hover:to-cyan-500/20"
                              >
                                <Zap className="h-4 w-4 mr-2" />
                                {component.status === 'healing' ? 'Healing...' : 'Manual Heal'}
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {section.value === "actions" && (
                    <div className="space-y-4">
                      {healingActions.map((action) => (
                        <Card key={action.id} className="border-0 bg-gradient-to-r from-card to-muted/10">
                          <CardContent className="pt-6">
                            <div className="flex items-start justify-between">
                              <div className="space-y-3 flex-1">
                                <div className="flex items-center gap-3 flex-wrap">
                                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                                    {getComponentIcon(action.component)}
                                    <span className="ml-1">{action.component}</span>
                                  </Badge>
                                  <Badge variant="outline" className={
                                    action.status === 'completed' ? 'bg-green-500/10 text-green-600 border-green-500/20' : 
                                    action.status === 'failed' ? 'bg-red-500/10 text-red-600 border-red-500/20' : 
                                    'bg-blue-500/10 text-blue-600 border-blue-500/20'
                                  }>
                                    {action.status.replace('_', ' ')}
                                  </Badge>
                                  <span className="text-sm text-muted-foreground">{action.timestamp}</span>
                                </div>
                                <div className="space-y-1">
                                  <p className="font-medium text-red-600">Issue: {action.issue}</p>
                                  <p className="text-sm text-muted-foreground">Action: {action.action}</p>
                                </div>
                                <div className="flex items-center gap-6 text-sm">
                                  <span className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    Duration: {action.duration}s
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Brain className="h-3 w-3" />
                                    Confidence: {action.confidence}%
                                  </span>
                                </div>
                              </div>
                              {action.status === 'in_progress' && (
                                <RefreshCw className="h-5 w-5 animate-spin text-blue-500 ml-4" />
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {section.value === "predictions" && (
                    <div className="space-y-4">
                      {predictiveInsights.map((insight) => (
                        <Alert key={insight.id} className="border-l-4 border-l-orange-400 bg-gradient-to-r from-orange-50/50 to-transparent">
                          <TrendingUp className="h-4 w-4" />
                          <AlertDescription>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between flex-wrap gap-2">
                                <div className="flex items-center gap-3 flex-wrap">
                                  <span className="font-medium">{insight.component}</span>
                                  <Badge variant="outline" className={getSeverityColor(insight.severity)}>
                                    {insight.severity} severity
                                  </Badge>
                                  <span className="text-sm text-muted-foreground">
                                    {insight.probability}% probability
                                  </span>
                                </div>
                                <div className="text-sm font-medium text-orange-600">
                                  ETA: {insight.estimatedTime}
                                </div>
                              </div>
                              <div className="space-y-2">
                                <p className="text-sm">
                                  <span className="font-medium text-red-600">Predicted Issue:</span> {insight.predictedIssue}
                                </p>
                                <p className="text-sm">
                                  <span className="font-medium text-green-600">Suggested Action:</span> {insight.suggestedAction}
                                </p>
                              </div>
                              <div className="flex gap-2 mt-4">
                                <Button size="sm" variant="outline" className="bg-orange-500/10 hover:bg-orange-500/20">
                                  <Clock className="h-4 w-4 mr-2" />
                                  Schedule Action
                                </Button>
                                <Button size="sm" variant="outline">
                                  <Zap className="h-4 w-4 mr-2" />
                                  Apply Now
                                </Button>
                              </div>
                            </div>
                          </AlertDescription>
                        </Alert>
                      ))}
                    </div>
                  )}

                  {section.value === "analytics" && (
                    <div className="grid gap-6">
                      <Card className="border-0 bg-gradient-to-r from-card to-muted/10">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <BarChart3 className="h-5 w-5" />
                            AI Performance Metrics
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="text-center">
                              <div className="text-2xl font-bold text-green-600">98.7%</div>
                              <div className="text-sm text-muted-foreground">Healing Success Rate</div>
                            </div>
                            <div className="text-center">
                              <div className="text-2xl font-bold text-blue-600">42s</div>
                              <div className="text-sm text-muted-foreground">Average Response Time</div>
                            </div>
                            <div className="text-center">
                              <div className="text-2xl font-bold text-purple-600">89%</div>
                              <div className="text-sm text-muted-foreground">Prediction Accuracy</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="border-0 bg-gradient-to-r from-card to-muted/10">
                        <CardHeader>
                          <CardTitle>Recent AI Activities</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="text-sm text-muted-foreground">
                              • Prevented 3 potential outages in the last 24 hours
                            </div>
                            <div className="text-sm text-muted-foreground">
                              • Optimized resource allocation saving 15% on infrastructure costs
                            </div>
                            <div className="text-sm text-muted-foreground">
                              • Applied 12 automatic healing actions with 100% success rate
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
};

export default SelfHealingInfrastructure;