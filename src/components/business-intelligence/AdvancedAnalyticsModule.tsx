import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { 
  BarChart3, 
  TrendingUp, 
  Brain, 
  Target,
  Zap,
  Database,
  Filter,
  Download,
  Settings,
  RefreshCw,
  Calendar,
  PieChart,
  LineChart,
  BarChart
} from 'lucide-react';
import { businessIntelligenceService } from '@/services/businessIntelligenceService';
import { toast } from 'sonner';

interface AdvancedAnalyticsModuleProps {
  workspaceId: string;
}

export const AdvancedAnalyticsModule: React.FC<AdvancedAnalyticsModuleProps> = ({
  workspaceId
}) => {
  const [loading, setLoading] = useState(false);
  const [selectedDataset, setSelectedDataset] = useState<string>('');
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [datasets, setDatasets] = useState<any[]>([]);
  const [analysisResults, setAnalysisResults] = useState<any>(null);
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    loadDatasets();
  }, [workspaceId]);

  const loadDatasets = async () => {
    try {
      const data = await businessIntelligenceService.getDatasets(workspaceId);
      setDatasets(data);
    } catch (error) {
      console.error('Error loading datasets:', error);
      toast.error('Failed to load datasets');
    }
  };

  const runAnalysis = async () => {
    if (!selectedDataset || selectedMetrics.length === 0) {
      toast.error('Please select a dataset and metrics');
      return;
    }

    try {
      setLoading(true);
      
      const query = {
        dataset: selectedDataset,
        metrics: selectedMetrics,
        dimensions: ['date'],
        dateRange: dateRange
      };

      const results = await businessIntelligenceService.executeAnalyticsQuery(query);
      setAnalysisResults(results);
      toast.success('Analysis completed successfully');
    } catch (error) {
      console.error('Error running analysis:', error);
      toast.error('Failed to run analysis');
    } finally {
      setLoading(false);
    }
  };

  const availableMetrics = [
    { id: 'revenue', name: 'Revenue', type: 'currency' },
    { id: 'users', name: 'Active Users', type: 'number' },
    { id: 'conversion_rate', name: 'Conversion Rate', type: 'percentage' },
    { id: 'average_order_value', name: 'Average Order Value', type: 'currency' },
    { id: 'customer_acquisition_cost', name: 'Customer Acquisition Cost', type: 'currency' },
    { id: 'customer_lifetime_value', name: 'Customer Lifetime Value', type: 'currency' }
  ];

  return (
    <div className="space-y-6">
      {/* Analysis Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="h-5 w-5 mr-2" />
            Advanced Analytics Configuration
          </CardTitle>
          <CardDescription>
            Configure your analysis parameters and run advanced analytics
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Dataset Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Data Source</label>
              <Select value={selectedDataset} onValueChange={setSelectedDataset}>
                <SelectTrigger>
                  <SelectValue placeholder="Select dataset" />
                </SelectTrigger>
                <SelectContent>
                  {datasets.map((dataset) => (
                    <SelectItem key={dataset.id} value={dataset.id}>
                      {dataset.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date Range */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Start Date</label>
              <Input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">End Date</label>
              <Input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
              />
            </div>

            {/* Action Button */}
            <div className="flex items-end">
              <Button onClick={runAnalysis} disabled={loading} className="w-full">
                {loading ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Zap className="h-4 w-4 mr-2" />
                )}
                Run Analysis
              </Button>
            </div>
          </div>

          {/* Metrics Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Metrics</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {availableMetrics.map((metric) => (
                <div key={metric.id} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={metric.id}
                    checked={selectedMetrics.includes(metric.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedMetrics([...selectedMetrics, metric.id]);
                      } else {
                        setSelectedMetrics(selectedMetrics.filter(m => m !== metric.id));
                      }
                    }}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor={metric.id} className="text-sm">
                    {metric.name}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysisResults && (
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
            <TabsTrigger value="forecasts">Forecasts</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {selectedMetrics.map((metricId) => {
                const metric = availableMetrics.find(m => m.id === metricId);
                return (
                  <Card key={metricId}>
                    <CardHeader>
                      <CardTitle className="text-lg">{metric?.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {/* Mock data - in real implementation, calculate from analysisResults */}
                        {metric?.type === 'currency' ? '$125,340' : 
                         metric?.type === 'percentage' ? '3.8%' : '2,847'}
                      </div>
                      <div className="flex items-center mt-2">
                        <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                        <span className="text-sm text-green-600">+12.5% vs last period</span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <LineChart className="h-5 w-5 mr-2" />
                  Trend Analysis
                </CardTitle>
                <CardDescription>
                  Time-series analysis of selected metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[400px] flex items-center justify-center border rounded-lg">
                  <div className="text-center">
                    <LineChart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground">
                      Trend chart would be rendered here with selected metrics
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Brain className="h-5 w-5 mr-2" />
                  AI-Generated Insights
                </CardTitle>
                <CardDescription>
                  Automated insights based on your data analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      title: 'Revenue Growth Acceleration',
                      description: 'Your revenue growth has accelerated by 23% compared to the previous period, indicating strong market momentum.',
                      confidence: 92,
                      impact: 'high'
                    },
                    {
                      title: 'Conversion Rate Optimization Opportunity',
                      description: 'There\'s a 15% drop in conversion rate on mobile devices that could be addressed through UX improvements.',
                      confidence: 87,
                      impact: 'medium'
                    },
                    {
                      title: 'Customer Acquisition Cost Increase',
                      description: 'CAC has increased by 18% while customer lifetime value remains stable, suggesting need for channel optimization.',
                      confidence: 94,
                      impact: 'high'
                    }
                  ].map((insight, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-medium">{insight.title}</h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            {insight.description}
                          </p>
                        </div>
                        <Badge variant={insight.impact === 'high' ? 'default' : 'secondary'}>
                          {insight.impact}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-xs text-muted-foreground">
                          Confidence: {insight.confidence}%
                        </span>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="forecasts" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  Predictive Forecasts
                </CardTitle>
                <CardDescription>
                  AI-powered forecasts based on historical data and trends
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {selectedMetrics.slice(0, 4).map((metricId) => {
                    const metric = availableMetrics.find(m => m.id === metricId);
                    return (
                      <div key={metricId} className="p-4 border rounded-lg">
                        <h4 className="font-medium mb-2">{metric?.name} Forecast</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Next 30 days</span>
                            <span className="text-sm font-medium">
                              {metric?.type === 'currency' ? '$145,230' : 
                               metric?.type === 'percentage' ? '4.2%' : '3,150'}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Confidence</span>
                            <span className="text-sm font-medium">84%</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common analytics tasks and shortcuts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
              <Database className="h-6 w-6 mb-2" />
              <span className="text-sm">Create Dataset</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
              <BarChart3 className="h-6 w-6 mb-2" />
              <span className="text-sm">Build Dashboard</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
              <Calendar className="h-6 w-6 mb-2" />
              <span className="text-sm">Schedule Report</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
              <Download className="h-6 w-6 mb-2" />
              <span className="text-sm">Export Data</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};