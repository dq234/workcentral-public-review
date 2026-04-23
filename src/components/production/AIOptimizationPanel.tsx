import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Brain, Zap, TrendingUp, AlertTriangle, CheckCircle, Bot, Target } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AIRecommendation {
  id: string;
  type: 'performance' | 'security' | 'cost' | 'scalability';
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  estimated_savings?: string;
  implementation_time?: string;
  action_items: string[];
}

interface SystemOptimization {
  category: string;
  current_score: number;
  optimized_score: number;
  improvement: number;
  recommendations: AIRecommendation[];
}

export const AIOptimizationPanel = () => {
  const [optimizations, setOptimizations] = useState<SystemOptimization[]>([]);
  const [aiRecommendations, setAiRecommendations] = useState<AIRecommendation[]>([]);
  const [optimizationProgress, setOptimizationProgress] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [autoOptimizeEnabled, setAutoOptimizeEnabled] = useState(false);

  useEffect(() => {
    loadAIRecommendations();
    startContinuousAnalysis();
  }, []);

  const loadAIRecommendations = async () => {
    setIsAnalyzing(true);
    try {
      // Empty state — populated when AI analysis completes
      setAiRecommendations([]);
      setOptimizations([]);
      
    } catch (error) {
      console.error('Failed to load AI recommendations:', error);
      toast.error('Failed to load AI recommendations');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const startContinuousAnalysis = () => {
    const interval = setInterval(() => {
      if (autoOptimizeEnabled) {
        setOptimizationProgress(prev => Math.min(prev + 2, 100));
      }
    }, 1000);

    return () => clearInterval(interval);
  };

  const implementRecommendation = async (recommendationId: string) => {
    try {
      setIsAnalyzing(true);
      
      // Simulate implementation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setAiRecommendations(prev => 
        prev.map(rec => 
          rec.id === recommendationId 
            ? { ...rec, implemented: true }
            : rec
        )
      );
      
      toast.success('Recommendation implemented successfully');
    } catch (error) {
      console.error('Failed to implement recommendation:', error);
      toast.error('Failed to implement recommendation');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleAutoOptimize = () => {
    setAutoOptimizeEnabled(!autoOptimizeEnabled);
    if (!autoOptimizeEnabled) {
      setOptimizationProgress(0);
      toast.success('Auto-optimization enabled');
    } else {
      toast.info('Auto-optimization disabled');
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      default: return 'outline';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'performance': return <Zap className="h-4 w-4" />;
      case 'security': return <AlertTriangle className="h-4 w-4" />;
      case 'cost': return <TrendingUp className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  // Generate mock performance data for visualization
  const performanceData = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    current: 78 + Math.sin(i * 0.5) * 8 + Math.random() * 4,
    optimized: 94 + Math.sin(i * 0.5) * 3 + Math.random() * 2,
    ai_predicted: 91 + Math.sin(i * 0.5) * 5 + Math.random() * 3
  }));

  return (
    <div className="grid gap-6">
      {/* AI Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI System Optimization
          </CardTitle>
          <CardDescription>
            Intelligent system analysis and automated optimization recommendations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-blue-500" />
                <span className="text-sm">AI Confidence</span>
              </div>
              <div className="text-2xl font-bold">88%</div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                <span className="text-sm">Potential Savings</span>
              </div>
              <div className="text-2xl font-bold">$2,400/mo</div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-purple-500" />
                <span className="text-sm">Performance Gain</span>
              </div>
              <div className="text-2xl font-bold">+32%</div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-orange-500" />
                <span className="text-sm">Recommendations</span>
              </div>
              <div className="text-2xl font-bold">{aiRecommendations.length}</div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={loadAIRecommendations} 
              disabled={isAnalyzing}
              className="flex items-center gap-2"
            >
              <Brain className="h-4 w-4" />
              {isAnalyzing ? 'Analyzing...' : 'Run AI Analysis'}
            </Button>
            <Button 
              variant={autoOptimizeEnabled ? "destructive" : "outline"}
              onClick={toggleAutoOptimize}
              className="flex items-center gap-2"
            >
              <Bot className="h-4 w-4" />
              {autoOptimizeEnabled ? 'Disable Auto-Optimize' : 'Enable Auto-Optimize'}
            </Button>
          </div>

          {autoOptimizeEnabled && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Auto-optimization Progress</span>
                <span>{optimizationProgress}%</span>
              </div>
              <Progress value={optimizationProgress} className="h-2" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Performance Prediction Chart */}
      <Card>
        <CardHeader>
          <CardTitle>AI Performance Prediction</CardTitle>
          <CardDescription>Predicted vs actual performance optimization impact</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="current" 
                stackId="1"
                stroke="hsl(var(--muted-foreground))" 
                fill="hsl(var(--muted))" 
                name="Current Performance"
              />
              <Area 
                type="monotone" 
                dataKey="ai_predicted" 
                stackId="2"
                stroke="hsl(var(--primary))" 
                fill="hsl(var(--primary))" 
                fillOpacity={0.6}
                name="AI Predicted"
              />
              <Area 
                type="monotone" 
                dataKey="optimized" 
                stackId="3"
                stroke="hsl(var(--accent))" 
                fill="hsl(var(--accent))" 
                fillOpacity={0.8}
                name="Optimized Performance"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Optimization Categories */}
      <div className="grid gap-6 md:grid-cols-3">
        {optimizations.map((optimization) => (
          <Card key={optimization.category}>
            <CardHeader>
              <CardTitle className="text-lg">{optimization.category}</CardTitle>
              <CardDescription>
                Current: {optimization.current_score}% → Optimized: {optimization.optimized_score}%
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Improvement Potential</span>
                  <span className="font-medium text-green-500">+{optimization.improvement}%</span>
                </div>
                <Progress value={optimization.optimized_score} className="h-2" />
              </div>
              
              <div className="text-sm text-muted-foreground">
                {optimization.recommendations.length} AI recommendations available
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* AI Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            AI Recommendations
          </CardTitle>
          <CardDescription>
            Intelligent optimization suggestions based on system analysis
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {aiRecommendations.map((recommendation) => (
            <div key={recommendation.id} className="border rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {getTypeIcon(recommendation.type)}
                    <span className="font-medium">{recommendation.title}</span>
                    <Badge variant={getImpactColor(recommendation.impact)}>
                      {recommendation.impact}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {recommendation.confidence}% confidence
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{recommendation.description}</p>
                  
                  {(recommendation.estimated_savings || recommendation.implementation_time) && (
                    <div className="flex gap-4 text-xs">
                      {recommendation.estimated_savings && (
                        <span className="text-green-600">💰 {recommendation.estimated_savings}</span>
                      )}
                      {recommendation.implementation_time && (
                        <span className="text-blue-600">⏱️ {recommendation.implementation_time}</span>
                      )}
                    </div>
                  )}
                </div>
                
                <Button 
                  size="sm"
                  onClick={() => implementRecommendation(recommendation.id)}
                  disabled={isAnalyzing || (recommendation as any).implemented}
                >
                  {(recommendation as any).implemented ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Implemented
                    </>
                  ) : (
                    'Implement'
                  )}
                </Button>
              </div>
              
              <div className="space-y-1">
                <div className="text-xs font-medium text-muted-foreground">Action Items:</div>
                <ul className="text-xs space-y-1">
                  {recommendation.action_items.map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-muted-foreground">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};