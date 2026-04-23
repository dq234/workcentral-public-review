import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Brain,
  TrendingUp,
  Users,
  DollarSign,
  Zap,
  Target,
  BarChart3,
  Calendar,
  Clock,
  Gauge,
  Activity,
  MapPin,
  Wifi,
  Coffee,
  Car,
  Shield,
  Lightbulb,
  ArrowUp,
  ArrowDown,
  Minus,
  CheckCircle,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import AIService, { WorkspaceAIOptimization } from '@/lib/ai/AIService';
import { formatPrice } from '@/lib/currency';
import { useLanguage } from '@/lib/i18n';

interface AIWorkspaceOptimizationProps {
  workspaceId: string;
  workspaceData: {
    id: string;
    size: number;
    capacity: number;
    bookingHistory: Array<{
      date: Date;
      duration: number;
      occupancy: number;
      revenue: number;
    }>;
    costs: {
      rent: number;
      utilities: number;
      maintenance: number;
      other: number;
    };
  };
  className?: string;
}

export function AIWorkspaceOptimization({ workspaceId, workspaceData, className = '' }: AIWorkspaceOptimizationProps) {
  const { t } = useLanguage();
  
  const [optimization, setOptimization] = useState<WorkspaceAIOptimization | null>(null);
  const [demandPrediction, setDemandPrediction] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'quarter'>('month');
  const [selectedRecommendation, setSelectedRecommendation] = useState<any>(null);
  
  useEffect(() => {
    loadOptimizationData();
  }, [workspaceId]);

  useEffect(() => {
    if (optimization) {
      loadDemandPrediction();
    }
  }, [optimization, selectedPeriod]);

  const loadOptimizationData = async () => {
    setIsAnalyzing(true);
    try {
      const optimizationResult = await AIService.optimizeWorkspace(workspaceData);
      setOptimization(optimizationResult);
    } catch (error) {
      console.error('Failed to load workspace optimization:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const loadDemandPrediction = async () => {
    try {
      const prediction = await AIService.predictWorkspaceDemand(workspaceId, selectedPeriod);
      setDemandPrediction(prediction);
    } catch (error) {
      console.error('Failed to load demand prediction:', error);
    }
  };

  const getUtilizationColor = (rate: number) => {
    if (rate >= 85) return 'text-green-600 bg-green-100';
    if (rate >= 70) return 'text-yellow-600 bg-yellow-100';
    if (rate >= 50) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'layout': return <MapPin className="w-5 h-5" />;
      case 'booking': return <Calendar className="w-5 h-5" />;
      case 'pricing': return <DollarSign className="w-5 h-5" />;
      case 'capacity': return <Users className="w-5 h-5" />;
      default: return <Lightbulb className="w-5 h-5" />;
    }
  };

  const getImpactTrend = (impact: number) => {
    if (impact > 10) return <ArrowUp className="w-4 h-4 text-green-500" />;
    if (impact < -10) return <ArrowDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-yellow-500" />;
  };

  const getDayName = (index: number) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days[index] || `Day ${index + 1}`;
  };

  if (isAnalyzing || !optimization) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Analyzing workspace with AI...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full max-w-7xl space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Brain className="w-8 h-8 text-primary" />
            AI Workspace Optimization
          </h1>
          <p className="text-muted-foreground mt-1">
            Intelligent insights and recommendations for optimal workspace performance
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge className="bg-primary text-white flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            AI Powered
          </Badge>
          <Button variant="outline" onClick={loadOptimizationData}>
            Refresh Analysis
          </Button>
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-2 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Gauge className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{optimization.utilizationAnalysis.currentRate}%</p>
                <p className="text-sm text-muted-foreground">Current Utilization</p>
              </div>
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs mb-1">
                <span>Target: {optimization.utilizationAnalysis.optimalRate}%</span>
                <span className={optimization.utilizationAnalysis.currentRate >= optimization.utilizationAnalysis.optimalRate ? 'text-green-600' : 'text-orange-600'}>
                  {optimization.utilizationAnalysis.currentRate >= optimization.utilizationAnalysis.optimalRate ? 'On Target' : 'Below Target'}
                </span>
              </div>
              <Progress 
                value={optimization.utilizationAnalysis.currentRate} 
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{optimization.utilizationAnalysis.wastedSpace}%</p>
                <p className="text-sm text-muted-foreground">Wasted Space</p>
              </div>
            </div>
            <div className="mt-2 text-xs text-muted-foreground">
              Potential optimization opportunity
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-red-600">
                  {formatPrice(Math.abs(optimization.utilizationAnalysis.costImpact), 'USD')}
                </p>
                <p className="text-sm text-muted-foreground">Annual Impact</p>
              </div>
            </div>
            <div className="mt-2 text-xs text-red-600">
              Lost revenue potential
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{optimization.recommendations.length}</p>
                <p className="text-sm text-muted-foreground">AI Recommendations</p>
              </div>
            </div>
            <div className="mt-2 text-xs text-blue-600">
              Ready for implementation
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="utilization" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="utilization">Utilization Analysis</TabsTrigger>
          <TabsTrigger value="recommendations">AI Recommendations</TabsTrigger>
          <TabsTrigger value="predictions">Demand Predictions</TabsTrigger>
          <TabsTrigger value="resources">Resource Optimization</TabsTrigger>
        </TabsList>

        {/* Utilization Analysis Tab */}
        <TabsContent value="utilization" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Current vs Optimal */}
            <Card>
              <CardHeader>
                <CardTitle>Utilization Comparison</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Current Utilization</span>
                    <span className="text-lg font-bold">{optimization.utilizationAnalysis.currentRate}%</span>
                  </div>
                  <Progress value={optimization.utilizationAnalysis.currentRate} className="h-3" />
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Optimal Utilization</span>
                    <span className="text-lg font-bold text-green-600">{optimization.utilizationAnalysis.optimalRate}%</span>
                  </div>
                  <Progress value={optimization.utilizationAnalysis.optimalRate} className="h-3" />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="text-center p-3 bg-red-50 rounded-lg">
                    <p className="text-2xl font-bold text-red-600">{optimization.utilizationAnalysis.wastedSpace}%</p>
                    <p className="text-xs text-red-600">Underutilized Space</p>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">
                      {optimization.utilizationAnalysis.optimalRate - optimization.utilizationAnalysis.currentRate}%
                    </p>
                    <p className="text-xs text-green-600">Improvement Potential</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Booking Patterns */}
            <Card>
              <CardHeader>
                <CardTitle>Weekly Booking Pattern</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {optimization.predictiveBooking.nextWeekDemand.map((demand, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <span className="w-12 text-sm font-medium">{getDayName(index)}</span>
                      <div className="flex-1">
                        <Progress value={demand} className="h-2" />
                      </div>
                      <span className="text-sm font-medium">{demand}%</span>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">Peak Hours</h4>
                  <div className="flex flex-wrap gap-2">
                    {optimization.predictiveBooking.peakHours.map((hour, index) => (
                      <Badge key={index} variant="outline" className="text-blue-700 border-blue-300">
                        {hour}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Seasonal Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Seasonal Utilization Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                <div className="text-center">
                  <BarChart3 className="w-8 h-8 mx-auto mb-2" />
                  <p>Seasonal trends visualization</p>
                  <p className="text-sm">Historical and predicted utilization patterns</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Recommendations Tab */}
        <TabsContent value="recommendations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recommendations List */}
            <Card>
              <CardHeader>
                <CardTitle>AI Optimization Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {optimization.recommendations.map((rec, index) => (
                    <div 
                      key={index} 
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        selectedRecommendation?.description === rec.description 
                          ? 'border-primary bg-primary/5' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedRecommendation(rec)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          {getRecommendationIcon(rec.type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold">{rec.type.replace('_', ' ').toUpperCase()}</h4>
                            <div className="flex items-center gap-1">
                              {getImpactTrend(rec.impact)}
                              <span className="text-sm font-medium">+{rec.impact}%</span>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>
                          
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="flex items-center justify-between">
                              <span>Cost:</span>
                              <span className="font-medium">{formatPrice(rec.cost, 'USD')}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span>Implementation:</span>
                              <Badge variant="outline" className="text-xs">
                                {rec.implementation}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Implementation Details */}
            <Card>
              <CardHeader>
                <CardTitle>Implementation Details</CardTitle>
              </CardHeader>
              <CardContent>
                {selectedRecommendation ? (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold text-lg mb-2">{selectedRecommendation.type.replace('_', ' ').toUpperCase()}</h3>
                      <p className="text-muted-foreground">{selectedRecommendation.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <h4 className="font-medium">Expected Impact</h4>
                        <div className="space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span>Revenue Increase:</span>
                            <span className="font-medium text-green-600">+{selectedRecommendation.impact}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Implementation Cost:</span>
                            <span className="font-medium">{formatPrice(selectedRecommendation.cost, 'USD')}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <h4 className="font-medium">Implementation</h4>
                        <div className="space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span>Difficulty:</span>
                            <Badge variant="outline">{selectedRecommendation.implementation}</Badge>
                          </div>
                          <div className="flex justify-between">
                            <span>Timeline:</span>
                            <span className="font-medium">2-4 weeks</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Action Steps</h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span>Analyze current {selectedRecommendation.type} configuration</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <AlertCircle className="w-4 h-4 text-yellow-500" />
                          <span>Plan implementation timeline</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span>Execute optimization changes</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Activity className="w-4 h-4 text-blue-500" />
                          <span>Monitor and measure results</span>
                        </div>
                      </div>
                    </div>

                    <Button className="w-full">
                      <Zap className="w-4 h-4 mr-2" />
                      Implement Recommendation
                    </Button>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    <Target className="w-8 h-8 mx-auto mb-2" />
                    <p>Select a recommendation to see implementation details</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Demand Predictions Tab */}
        <TabsContent value="predictions" className="space-y-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Demand Forecasting</h2>
            <Select value={selectedPeriod} onValueChange={(value: any) => setSelectedPeriod(value)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">Next Week</SelectItem>
                <SelectItem value="month">Next Month</SelectItem>
                <SelectItem value="quarter">Next Quarter</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Predicted Demand</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                  <div className="text-center">
                    <TrendingUp className="w-8 h-8 mx-auto mb-2" />
                    <p>Demand forecasting chart</p>
                    <p className="text-sm">AI-powered booking predictions</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Confidence Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                {demandPrediction && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Prediction Accuracy</h4>
                      <Progress value={92} className="mb-2" />
                      <p className="text-sm text-muted-foreground">92% confidence based on historical data</p>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Key Insights</h4>
                      <div className="space-y-2 text-sm">
                        {demandPrediction.recommendations?.map((rec: string, index: number) => (
                          <div key={index} className="flex items-center gap-2">
                            <Lightbulb className="w-4 h-4 text-yellow-500" />
                            <span>{rec}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Resource Optimization Tab */}
        <TabsContent value="resources" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Resource Optimization Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {optimization.resourceOptimization.map((resource, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold">{resource.resource}</h4>
                      <Badge className="bg-green-500 text-white">
                        Save {formatPrice(resource.savings, 'USD')}/mo
                      </Badge>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Current Usage:</span>
                        <span className="font-medium">{resource.currentUsage}%</span>
                      </div>
                      <Progress value={resource.currentUsage} className="h-2" />
                      
                      <div className="flex justify-between">
                        <span>Recommended:</span>
                        <span className="font-medium text-green-600">{resource.recommendedLevel}%</span>
                      </div>
                      <Progress value={resource.recommendedLevel} className="h-2" />
                    </div>

                    <div className="mt-3 pt-3 border-t">
                      <div className="flex justify-between text-sm">
                        <span>Monthly Savings:</span>
                        <span className="font-semibold text-green-600">
                          {formatPrice(resource.savings, 'USD')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AIWorkspaceOptimization;