
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, 
  TrendingDown, 
  Brain, 
  Target, 
  DollarSign, 
  Users, 
  AlertTriangle,
  Zap,
  BarChart3,
  PieChart
} from 'lucide-react';
import { usePredictiveAnalytics } from '@/hooks/usePredictiveAnalytics';

export const PredictiveAnalyticsDashboard: React.FC = () => {
  const { 
    models, 
    customerInsights, 
    isLoading, 
    generatePredictions, 
    generateCustomerInsights 
  } = usePredictiveAnalytics();
  
  const [selectedModel, setSelectedModel] = useState<string>('revenue_forecast');

  useEffect(() => {
    // Initialize with revenue forecasting
    generatePredictions('revenue_forecast');
    generateCustomerInsights();
  }, []);

  const handleGenerateModel = async (modelType: string) => {
    setSelectedModel(modelType);
    await generatePredictions(modelType);
  };

  const getModelIcon = (type: string) => {
    const icons: Record<string, React.ReactNode> = {
      'revenue_forecast': <DollarSign className="h-5 w-5 text-green-600" />,
      'churn_prediction': <AlertTriangle className="h-5 w-5 text-red-600" />,
      'demand_prediction': <BarChart3 className="h-5 w-5 text-blue-600" />,
      'customer_lifetime_value': <Users className="h-5 w-5 text-purple-600" />
    };
    return icons[type] || <Brain className="h-5 w-5" />;
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const currentModel = models.find(m => m.type === selectedModel);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Brain className="h-6 w-6 text-purple-600" />
          Predictive Analytics
        </h2>
        <Button 
          onClick={generateCustomerInsights} 
          disabled={isLoading}
          className="bg-purple-600 hover:bg-purple-700"
        >
          <Zap className="h-4 w-4 mr-2" />
          Refresh Insights
        </Button>
      </div>

      <Tabs value={selectedModel} onValueChange={setSelectedModel}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="revenue_forecast">Revenue</TabsTrigger>
          <TabsTrigger value="churn_prediction">Churn</TabsTrigger>
          <TabsTrigger value="demand_prediction">Demand</TabsTrigger>
          <TabsTrigger value="customer_lifetime_value">CLV</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue_forecast" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Next 7 Days</p>
                    <p className="text-2xl font-bold text-green-600">
                      {currentModel?.predictions[0] ? formatCurrency(currentModel.predictions[0].predictedValue) : '---'}
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Next 30 Days</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {currentModel?.predictions[3] ? formatCurrency(currentModel.predictions[3].predictedValue) : '---'}
                    </p>
                  </div>
                  <BarChart3 className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Model Accuracy</p>
                    <p className="text-2xl font-bold">
                      {currentModel ? formatPercentage(currentModel.accuracy) : '---'}
                    </p>
                  </div>
                  <Target className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Confidence</p>
                    <p className={`text-2xl font-bold ${currentModel?.predictions[0] ? getConfidenceColor(currentModel.predictions[0].confidence) : ''}`}>
                      {currentModel?.predictions[0] ? formatPercentage(currentModel.predictions[0].confidence) : '---'}
                    </p>
                  </div>
                  <Brain className="h-8 w-8 text-gray-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="churn_prediction" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Predicted Churn Rate</p>
                    <p className="text-2xl font-bold text-red-600">
                      {currentModel?.predictions[0] ? formatPercentage(currentModel.predictions[0].predictedValue) : '---'}
                    </p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">At Risk Customers</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {customerInsights.filter(c => c.churnProbability > 0.2).length}
                    </p>
                  </div>
                  <Users className="h-8 w-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Avg Customer LTV</p>
                    <p className="text-2xl font-bold text-green-600">
                      {customerInsights.length > 0 ? formatCurrency(customerInsights.reduce((sum, c) => sum + c.lifetimeValue, 0) / customerInsights.length) : '---'}
                    </p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="demand_prediction" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Service Demand Forecast</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {currentModel?.predictions.map((prediction, index) => (
                  <div key={prediction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">Week {index + 1}</p>
                      <p className="text-sm text-gray-600">
                        {prediction.targetDate.toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{Math.round(prediction.predictedValue)} requests</p>
                      <p className="text-sm text-gray-600">
                        {formatPercentage(prediction.confidence)} confidence
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="customer_lifetime_value" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Customer Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {customerInsights.slice(0, 5).map((insight) => (
                    <div key={insight.customerId} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-medium">{insight.customerId}</span>
                        <Badge variant={insight.churnProbability > 0.2 ? 'destructive' : 'secondary'}>
                          {insight.churnProbability > 0.2 ? 'At Risk' : 'Stable'}
                        </Badge>
                      </div>
                      <div className="space-y-1 text-sm">
                        <p>LTV: {formatCurrency(insight.lifetimeValue)}</p>
                        <p>Churn Risk: {formatPercentage(insight.churnProbability)}</p>
                        <p className="text-blue-600">{insight.nextBestAction}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Model Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {models.map((model) => (
                    <div key={model.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getModelIcon(model.type)}
                          <span className="font-medium">{model.name}</span>
                        </div>
                        <Badge variant="outline">
                          {formatPercentage(model.accuracy)}
                        </Badge>
                      </div>
                      <Progress value={model.accuracy * 100} className="h-2" />
                      <p className="text-xs text-gray-600">
                        Last trained: {model.lastTrained.toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Model Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Model Controls</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['revenue_forecast', 'churn_prediction', 'demand_prediction', 'customer_lifetime_value'].map((modelType) => (
              <Button
                key={modelType}
                variant={selectedModel === modelType ? 'default' : 'outline'}
                onClick={() => handleGenerateModel(modelType)}
                disabled={isLoading}
                className="flex items-center gap-2"
              >
                {getModelIcon(modelType)}
                Generate
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PredictiveAnalyticsDashboard;
