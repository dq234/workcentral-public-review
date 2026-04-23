import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  ScatterChart,
  Scatter
} from 'recharts';
import {
  Brain,
  TrendingUp,
  AlertTriangle,
  Target,
  Zap,
  Lightbulb,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  BarChart3
} from 'lucide-react';

interface PredictionModel {
  id: string;
  name: string;
  type: 'linear_regression' | 'time_series' | 'classification' | 'anomaly_detection';
  accuracy: number;
  status: 'training' | 'ready' | 'error';
  lastTrained: string;
  predictions: any[];
}

interface AIInsight {
  id: string;
  type: 'trend' | 'anomaly' | 'opportunity' | 'warning';
  title: string;
  description: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high' | 'critical';
  actionable: boolean;
  data: any;
  timestamp: string;
}

interface PredictiveAnalyticsProps {
  dateRange?: string;
  workspaceId?: string;
}

export const PredictiveAnalytics: React.FC<PredictiveAnalyticsProps> = ({
  dateRange = 'last_30_days',
  workspaceId
}) => {
  const [models, setModels] = useState<PredictionModel[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('user_growth');
  const [isTraining, setIsTraining] = useState(false);
  const [forecastPeriod, setForecastPeriod] = useState('30_days');
  
  const { toast } = useToast();

  useEffect(() => {
    loadPredictiveModels();
    generateAIInsights();
  }, [dateRange, workspaceId]);

  const loadPredictiveModels = () => {
    // No predictive models loaded yet — training pipeline not configured
    setModels([]);
  };

  const generateAIInsights = () => {
    // No AI insights available yet
    setInsights([]);
  };

  const generateUserGrowthPredictions = () => {
    const data = [];
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      data.push({
        date: date.toISOString().split('T')[0],
        predicted: 1000 + i * 15 + Math.random() * 50,
        confidence_upper: 1000 + i * 15 + Math.random() * 50 + 20,
        confidence_lower: 1000 + i * 15 + Math.random() * 50 - 20,
        actual: i < 7 ? 1000 + i * 12 + Math.random() * 30 : null
      });
    }
    return data;
  };

  const generateChurnPredictions = () => {
    return [
      { segment: 'High Value', risk_score: 12, users_at_risk: 47 },
      { segment: 'Medium Value', risk_score: 8, users_at_risk: 123 },
      { segment: 'Low Value', risk_score: 15, users_at_risk: 89 },
      { segment: 'New Users', risk_score: 22, users_at_risk: 156 }
    ];
  };

  const generateRevenueForecast = () => {
    const data = [];
    for (let i = 0; i < 12; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() + i);
      data.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        predicted_revenue: 50000 + i * 5000 + Math.random() * 10000,
        confidence: 85 + Math.random() * 10
      });
    }
    return data;
  };

  const generateAnomalyDetection = () => {
    const data = [];
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() - 30 + i);
      data.push({
        date: date.toISOString().split('T')[0],
        value: 100 + Math.random() * 50,
        anomaly_score: Math.random() * 100,
        is_anomaly: Math.random() > 0.85
      });
    }
    return data;
  };

  const trainModel = async (modelId: string) => {
    setIsTraining(true);
    
    try {
      // Simulate model training
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      setModels(prev => prev.map(model => 
        model.id === modelId 
          ? { 
              ...model, 
              status: 'ready' as const, 
              lastTrained: new Date().toISOString(),
              accuracy: Math.min(model.accuracy + Math.random() * 5, 98)
            }
          : model
      ));
      
      toast({
        title: "Model Training Complete",
        description: `${models.find(m => m.id === modelId)?.name} has been retrained successfully.`,
      });
    } catch (error) {
      toast({
        title: "Training Failed",
        description: "Model training encountered an error. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsTraining(false);
    }
  };

  const getInsightIcon = (type: AIInsight['type']) => {
    switch (type) {
      case 'trend': return <TrendingUp className="h-4 w-4" />;
      case 'anomaly': return <AlertTriangle className="h-4 w-4" />;
      case 'opportunity': return <Target className="h-4 w-4" />;
      case 'warning': return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const getInsightColor = (type: AIInsight['type']) => {
    switch (type) {
      case 'trend': return 'text-blue-600 bg-blue-100';
      case 'anomaly': return 'text-orange-600 bg-orange-100';
      case 'opportunity': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-red-600 bg-red-100';
    }
  };

  const getImpactColor = (impact: AIInsight['impact']) => {
    switch (impact) {
      case 'low': return 'bg-gray-100 text-gray-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'high': return 'bg-orange-100 text-orange-700';
      case 'critical': return 'bg-red-100 text-red-700';
    }
  };

  const selectedModelData = models.find(m => m.id === selectedModel);

  return (
    <div className="space-y-6">
      {/* AI Insights Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {insights.slice(0, 4).map((insight) => (
          <Card key={insight.id} className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className={`p-2 rounded-lg ${getInsightColor(insight.type)}`}>
                  {getInsightIcon(insight.type)}
                </div>
                <Badge variant="outline" className={getImpactColor(insight.impact)}>
                  {insight.impact}
                </Badge>
              </div>
              <h3 className="font-semibold text-sm mb-1">{insight.title}</h3>
              <p className="text-xs text-muted-foreground mb-2">{insight.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {insight.confidence}% confidence
                </span>
                {insight.actionable && (
                  <Badge variant="secondary" className="text-xs">
                    Actionable
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Predictive Models */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Predictive Models
          </CardTitle>
          <CardDescription>
            AI-powered forecasting and prediction models for your data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {models.map((model) => (
              <Card key={model.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-sm">{model.name}</h3>
                    <Badge variant={model.status === 'ready' ? 'default' : 'secondary'}>
                      {model.status}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span>Accuracy</span>
                      <span className="font-medium">{model.accuracy.toFixed(1)}%</span>
                    </div>
                    <Progress value={model.accuracy} className="h-2" />
                    <div className="text-xs text-muted-foreground">
                      Last trained: {new Date(model.lastTrained).toLocaleDateString()}
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full"
                      onClick={() => trainModel(model.id)}
                      disabled={isTraining}
                    >
                      {isTraining ? 'Training...' : 'Retrain Model'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Forecast Visualization */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Predictive Forecasting
              </CardTitle>
              <CardDescription>
                View detailed predictions and confidence intervals
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Select value={selectedModel} onValueChange={setSelectedModel}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {models.map(model => (
                    <SelectItem key={model.id} value={model.id}>
                      {model.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={forecastPeriod} onValueChange={setForecastPeriod}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7_days">7 Days</SelectItem>
                  <SelectItem value="30_days">30 Days</SelectItem>
                  <SelectItem value="90_days">90 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {selectedModelData && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span>Predictions</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span>Actual Data</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                  <span>Confidence Interval</span>
                </div>
              </div>
              
              <ResponsiveContainer width="100%" height={300}>
                {selectedModel === 'user_growth' ? (
                  <AreaChart data={selectedModelData.predictions}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Area 
                      type="monotone" 
                      dataKey="confidence_upper" 
                      stackId="1" 
                      stroke="none" 
                      fill="#e5e7eb" 
                      fillOpacity={0.3}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="confidence_lower" 
                      stackId="1" 
                      stroke="none" 
                      fill="#ffffff" 
                      fillOpacity={1}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="predicted" 
                      stroke="#3b82f6" 
                      strokeWidth={2} 
                      dot={false}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="actual" 
                      stroke="#10b981" 
                      strokeWidth={2} 
                      dot={{ r: 3 }}
                    />
                  </AreaChart>
                ) : selectedModel === 'anomaly_detection' ? (
                  <ScatterChart data={selectedModelData.predictions}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Scatter 
                      dataKey="value" 
                      fill="#3b82f6"
                    />
                  </ScatterChart>
                ) : (
                  <LineChart data={selectedModelData.predictions}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey={selectedModel === 'revenue_forecast' ? 'month' : 'segment'} />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey={selectedModel === 'revenue_forecast' ? 'predicted_revenue' : 'risk_score'} 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                    />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detailed AI Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            AI-Generated Insights
          </CardTitle>
          <CardDescription>
            Intelligent analysis and actionable recommendations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {insights.map((insight) => (
              <div key={insight.id} className="flex items-start gap-4 p-4 border rounded-lg">
                <div className={`p-2 rounded-lg ${getInsightColor(insight.type)}`}>
                  {getInsightIcon(insight.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold">{insight.title}</h3>
                    <div className="flex gap-2">
                      <Badge variant="outline" className={getImpactColor(insight.impact)}>
                        {insight.impact} impact
                      </Badge>
                      <Badge variant="secondary">
                        {insight.confidence}% confidence
                      </Badge>
                    </div>
                  </div>
                  <p className="text-muted-foreground mb-2">{insight.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {new Date(insight.timestamp).toLocaleString()}
                    </span>
                    {insight.actionable && (
                      <Button variant="outline" size="sm">
                        View Recommendations
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};