import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSalesForecasting } from '../hooks/useSalesForecasting';
import { SalesForecast } from '../types';
import { TrendingUp, TrendingDown, Activity, DollarSign, Target, Calendar, BarChart3, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

interface SalesForecastingProps {
  workspaceId?: string;
}

const SalesForecasting: React.FC<SalesForecastingProps> = ({ workspaceId }) => {
  const { toast } = useToast();
  const {
    forecasts,
    loading,
    generateForecast,
    getForecastAccuracy,
    getPipelineMetrics,
    getTrendAnalysis,
  } = useSalesForecasting();

  const [selectedPeriod, setSelectedPeriod] = useState('monthly');
  const [pipelineMetrics, setPipelineMetrics] = useState<any>(null);
  const [trendAnalysis, setTrendAnalysis] = useState<any>(null);

  useEffect(() => {
    loadPipelineMetrics();
    loadTrendAnalysis();
  }, []);

  const loadPipelineMetrics = async () => {
    try {
      const metrics = await getPipelineMetrics();
      setPipelineMetrics(metrics);
    } catch (error) {
      console.error('Failed to load pipeline metrics:', error);
    }
  };

  const loadTrendAnalysis = () => {
    const analysis = getTrendAnalysis();
    setTrendAnalysis(analysis);
  };

  const handleGenerateForecast = async () => {
    try {
      await generateForecast(selectedPeriod);
      toast({
        title: "Forecast Generated",
        description: `${selectedPeriod} forecast has been generated successfully.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate forecast.",
        variant: "destructive",
      });
    }
  };

  const forecastAccuracy = getForecastAccuracy();

  const chartData = forecasts.slice(0, 6).map((forecast, index) => ({
    month: new Date(forecast.period_start).toLocaleDateString('en-US', { month: 'short' }),
    actual: forecast.actual_amount,
    predicted: forecast.ai_predicted_amount,
    deals: 15 + index * 3, // This would come from actual deal data
  })).reverse();

  const pipelineData = [
    { stage: 'Lead', value: 150, probability: 10 },
    { stage: 'Qualified', value: 80, probability: 25 },
    { stage: 'Proposal', value: 45, probability: 50 },
    { stage: 'Negotiation', value: 20, probability: 75 },
    { stage: 'Closed Won', value: 12, probability: 100 },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Sales Forecasting</h2>
          <p className="text-muted-foreground">
            AI-powered sales predictions and pipeline analysis.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="quarterly">Quarterly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleGenerateForecast}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Generate Forecast
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Forecast Accuracy</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {forecastAccuracy ? `${forecastAccuracy.toFixed(1)}%` : 'N/A'}
            </div>
            <p className="text-xs text-muted-foreground">Last 6 months average</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pipeline Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$485K</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+12%</span> from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Predicted Closes</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">28</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue Trend</CardTitle>
            {trendAnalysis?.trend === 'up' ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {trendAnalysis?.trend === 'up' ? '+' : ''}
              {trendAnalysis?.percentage?.toFixed(1) || '0'}%
            </div>
            <p className="text-xs text-muted-foreground">
              {trendAnalysis?.trend || 'stable'} trend
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="forecast" className="space-y-4">
        <TabsList>
          <TabsTrigger value="forecast">Forecast Chart</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline Analysis</TabsTrigger>
          <TabsTrigger value="history">Historical Data</TabsTrigger>
        </TabsList>

        <TabsContent value="forecast" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Forecast vs Actual</CardTitle>
              <CardDescription>
                Comparison of predicted and actual revenue over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`$${value?.toLocaleString()}`, '']} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="actual"
                    stroke="#8884d8"
                    strokeWidth={2}
                    name="Actual Revenue"
                  />
                  <Line
                    type="monotone"
                    dataKey="predicted"
                    stroke="#82ca9d"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Predicted Revenue"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pipeline" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Pipeline by Stage</CardTitle>
                <CardDescription>Current deals distribution</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pipelineData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ stage, value }) => `${stage}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pipelineData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Stage Conversion Rates</CardTitle>
                <CardDescription>Probability of deal progression</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pipelineData.map((stage, index) => (
                    <div key={stage.stage} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{stage.stage}</span>
                        <span className="text-sm text-muted-foreground">
                          {stage.probability}%
                        </span>
                      </div>
                      <Progress value={stage.probability} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Historical Forecasts</CardTitle>
              <CardDescription>
                Previous forecasts and their accuracy
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {forecasts.slice(0, 5).map((forecast) => (
                  <div key={forecast.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <div className="font-medium">
                        {forecast.forecast_period.charAt(0).toUpperCase() + forecast.forecast_period.slice(1)} Forecast
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(forecast.period_start).toLocaleDateString()} - {new Date(forecast.period_end).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="font-bold">${forecast.ai_predicted_amount.toLocaleString()}</div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={forecast.actual_amount ? "default" : "secondary"}>
                          {(forecast.confidence_level * 100).toFixed(0)}% confidence
                        </Badge>
                        {forecast.actual_amount && (
                          <Badge variant="outline">
                            Actual: ${forecast.actual_amount.toLocaleString()}
                          </Badge>
                        )}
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
};

export default SalesForecasting;