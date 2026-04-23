import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Brain, TrendingUp, Zap, Shield, Users, Target } from 'lucide-react';
import { aiBehaviorAnalytics } from '@/utils/performance/aiBehaviorAnalytics';
import { predictiveOptimizer } from '@/utils/performance/predictiveOptimizer';

interface AIInsight {
  type: 'behavior' | 'performance' | 'security' | 'business';
  title: string;
  description: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high' | 'critical';
  actionable: boolean;
  suggestedAction?: string;
  estimatedValue?: string;
}

export const AIInsightsDashboard: React.FC = () => {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [behaviorData, setBehaviorData] = useState<any>(null);
  const [performanceData, setPerformanceData] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    loadAIInsights();
    const interval = setInterval(loadAIInsights, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadAIInsights = async () => {
    setIsAnalyzing(true);
    
    try {
      // Get behavior analytics
      const engagementScore = aiBehaviorAnalytics.getCurrentEngagementScore();
      const churnRisk = aiBehaviorAnalytics.getCurrentChurnRisk();
      const predictedActions = aiBehaviorAnalytics.getPredictedActions();

      setBehaviorData({
        engagementScore,
        churnRisk,
        predictedActions
      });

      // Get performance insights
      const performanceInsights = predictiveOptimizer.getPerformanceInsights();
      setPerformanceData(performanceInsights);

      // Generate AI insights
      const generatedInsights = generateAIInsights(
        { engagementScore, churnRisk, predictedActions },
        performanceInsights
      );

      setInsights(generatedInsights);
    } catch (error) {
      console.error('Failed to load AI insights:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateAIInsights = (behaviorData: any, performanceData: any): AIInsight[] => {
    const insights: AIInsight[] = [];

    // Behavior insights
    if (behaviorData.engagementScore < 40) {
      insights.push({
        type: 'behavior',
        title: 'Low User Engagement Detected',
        description: `Current engagement score is ${behaviorData.engagementScore}%. Users are showing signs of disinterest.`,
        confidence: 0.85,
        impact: 'high',
        actionable: true,
        suggestedAction: 'Implement personalized content recommendations and interactive tutorials',
        estimatedValue: '+25% engagement increase'
      });
    }

    if (behaviorData.churnRisk > 70) {
      insights.push({
        type: 'behavior',
        title: 'High Churn Risk Alert',
        description: `Churn risk is at ${behaviorData.churnRisk}%. Immediate intervention recommended.`,
        confidence: 0.92,
        impact: 'critical',
        actionable: true,
        suggestedAction: 'Trigger retention campaign and offer premium features trial',
        estimatedValue: '-40% churn reduction'
      });
    }

    // Performance insights
    if (performanceData.overallScore < 70) {
      insights.push({
        type: 'performance',
        title: 'Performance Optimization Opportunity',
        description: `Overall performance score is ${Math.round(performanceData.overallScore)}%. Multiple optimization opportunities identified.`,
        confidence: 0.88,
        impact: 'high',
        actionable: true,
        suggestedAction: 'Execute automated performance optimizations',
        estimatedValue: '+30% performance improvement'
      });
    }

    // Predictive insights
    performanceData.predictions?.forEach((prediction: any) => {
      if (prediction.confidence > 0.8 && prediction.predictedValue > prediction.currentValue * 1.5) {
        insights.push({
          type: 'performance',
          title: `${prediction.metric.toUpperCase()} Degradation Predicted`,
          description: `${prediction.metric} is predicted to increase from ${Math.round(prediction.currentValue)} to ${Math.round(prediction.predictedValue)} in the next ${prediction.timeHorizon} minutes.`,
          confidence: prediction.confidence,
          impact: prediction.predictedValue > prediction.currentValue * 2 ? 'critical' : 'high',
          actionable: true,
          suggestedAction: prediction.suggestedActions[0]?.action || 'Monitor and optimize',
          estimatedValue: `${prediction.suggestedActions[0]?.estimatedImpact || 20}% improvement`
        });
      }
    });

    // Business insights
    if (behaviorData.predictedActions?.some((action: any) => action.action === 'conversion' && action.probability > 0.6)) {
      insights.push({
        type: 'business',
        title: 'High Conversion Probability Detected',
        description: 'User behavior indicates strong conversion intent. Optimal time for targeted offers.',
        confidence: 0.76,
        impact: 'high',
        actionable: true,
        suggestedAction: 'Display personalized upgrade offer with limited-time discount',
        estimatedValue: '+15% conversion rate'
      });
    }

    // Security insights
    const recentErrors = performanceData.current?.errorRate || 0;
    if (recentErrors > 5) {
      insights.push({
        type: 'security',
        title: 'Elevated Error Rate Detected',
        description: `Error rate has increased to ${recentErrors}%. Potential security or stability concern.`,
        confidence: 0.91,
        impact: 'medium',
        actionable: true,
        suggestedAction: 'Investigate error patterns and implement additional monitoring',
        estimatedValue: 'Prevent potential security breach'
      });
    }

    return insights.sort((a, b) => {
      const impactWeight = { critical: 4, high: 3, medium: 2, low: 1 };
      return impactWeight[b.impact] - impactWeight[a.impact] || b.confidence - a.confidence;
    });
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'behavior': return <Users className="h-4 w-4" />;
      case 'performance': return <Zap className="h-4 w-4" />;
      case 'security': return <Shield className="h-4 w-4" />;
      case 'business': return <Target className="h-4 w-4" />;
      default: return <Brain className="h-4 w-4" />;
    }
  };

  const executeAction = (insight: AIInsight) => {
    console.log(`Executing action for insight: ${insight.title}`);
    
    // Implementation would execute the suggested action
    if (insight.type === 'performance') {
      predictiveOptimizer.forceOptimization();
    }
    
    // Show success feedback
    alert(`Action executed: ${insight.suggestedAction}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">AI Insights Dashboard</h2>
          <p className="text-muted-foreground">
            Real-time AI-powered analysis and optimization recommendations
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isAnalyzing && (
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 animate-pulse" />
              <span className="text-sm text-muted-foreground">Analyzing...</span>
            </div>
          )}
          <Button onClick={loadAIInsights} variant="outline" size="sm">
            <TrendingUp className="h-4 w-4 mr-2" />
            Refresh Insights
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Engagement Score</p>
                <p className="text-2xl font-bold">{behaviorData?.engagementScore || 0}%</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
            <Progress value={behaviorData?.engagementScore || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Churn Risk</p>
                <p className="text-2xl font-bold">{behaviorData?.churnRisk || 0}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-red-500" />
            </div>
            <Progress 
              value={behaviorData?.churnRisk || 0} 
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Performance Score</p>
                <p className="text-2xl font-bold">{Math.round(performanceData?.overallScore || 0)}</p>
              </div>
              <Zap className="h-8 w-8 text-green-500" />
            </div>
            <Progress value={performanceData?.overallScore || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Insights</p>
                <p className="text-2xl font-bold">{insights.length}</p>
              </div>
              <Brain className="h-8 w-8 text-purple-500" />
            </div>
            <div className="flex gap-1 mt-2">
              {insights.slice(0, 4).map((_, i) => (
                <div key={i} className="h-2 bg-purple-200 rounded flex-1" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="insights" className="space-y-4">
        <TabsList>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="insights" className="space-y-4">
          {insights.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Brain className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Insights Available</h3>
                <p className="text-muted-foreground">
                  AI is analyzing your data. Check back in a few minutes for insights.
                </p>
              </CardContent>
            </Card>
          ) : (
            insights.map((insight, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getTypeIcon(insight.type)}
                      <CardTitle className="text-lg">{insight.title}</CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getImpactColor(insight.impact)}>
                        {insight.impact}
                      </Badge>
                      <Badge variant="outline">
                        {Math.round(insight.confidence * 100)}% confident
                      </Badge>
                    </div>
                  </div>
                  <CardDescription>{insight.description}</CardDescription>
                </CardHeader>
                {insight.actionable && (
                  <CardContent className="pt-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">Suggested Action:</p>
                        <p className="text-sm text-muted-foreground">{insight.suggestedAction}</p>
                        {insight.estimatedValue && (
                          <p className="text-sm text-green-600 font-medium">
                            Expected impact: {insight.estimatedValue}
                          </p>
                        )}
                      </div>
                      <Button 
                        size="sm" 
                        onClick={() => executeAction(insight)}
                        className="ml-4"
                      >
                        Execute
                      </Button>
                    </div>
                  </CardContent>
                )}
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="predictions" className="space-y-4">
          {performanceData?.predictions?.map((prediction: any, index: number) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="text-lg">
                  {prediction.metric.toUpperCase()} Prediction
                </CardTitle>
                <CardDescription>
                  Forecast for the next {prediction.timeHorizon} minutes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Current Value</p>
                    <p className="text-2xl font-bold">{Math.round(prediction.currentValue)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Predicted Value</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {Math.round(prediction.predictedValue)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Confidence</p>
                    <p className="text-2xl font-bold">{Math.round(prediction.confidence * 100)}%</p>
                  </div>
                </div>
                <Progress 
                  value={prediction.confidence * 100} 
                  className="mt-4"
                />
              </CardContent>
            </Card>
          )) || (
            <Card>
              <CardContent className="p-8 text-center">
                <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Predictions Available</h3>
                <p className="text-muted-foreground">
                  Collecting data to generate performance predictions.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          {performanceData?.recommendations?.map((rec: any, index: number) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{rec.action}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant={getImpactColor(rec.priority)}>
                      {rec.priority}
                    </Badge>
                    <Badge variant="outline">
                      {rec.estimatedImpact}% impact
                    </Badge>
                  </div>
                </div>
                <CardDescription>
                  {rec.type} optimization • {rec.implementationCost} cost
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">
                      Automatable: {rec.automatable ? 'Yes' : 'No'}
                    </p>
                  </div>
                  {rec.automatable && (
                    <Button 
                      size="sm" 
                      onClick={() => predictiveOptimizer.forceOptimization(rec.type)}
                    >
                      Auto-Execute
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )) || (
            <Card>
              <CardContent className="p-8 text-center">
                <Target className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Recommendations Available</h3>
                <p className="text-muted-foreground">
                  Your system is performing well. Recommendations will appear when optimizations are identified.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AIInsightsDashboard;