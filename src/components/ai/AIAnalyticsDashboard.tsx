// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Brain,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Lightbulb,
  AlertTriangle,
  CheckCircle,
  DollarSign,
  Users,
  Zap,
  Clock,
  Globe,
  Rocket,
  Star,
  ArrowUp,
  ArrowDown,
  Minus,
  Eye,
  RefreshCw,
  Download,
  Share,
  Filter,
  Calendar,
  Gauge
} from 'lucide-react';
import AIService, { AIInsight } from '@/lib/ai/AIService';
import { BusinessIntelligenceInsight, PredictiveModel, MarketIntelligence } from '@/types/ai';
import { formatPrice } from '@/lib/currency';
import { useLanguage } from '@/lib/i18n';

interface AIAnalyticsDashboardProps {
  businessId: string;
  businessData: Record<string, any>;
  timeRange: '7d' | '30d' | '90d' | '1y';
  className?: string;
}

export function AIAnalyticsDashboard({ 
  businessId, 
  businessData, 
  timeRange = '30d', 
  className = '' 
}: AIAnalyticsDashboardProps) {
  const { t } = useLanguage();
  
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [biInsights, setBIInsights] = useState<BusinessIntelligenceInsight[]>([]);
  const [marketIntel, setMarketIntel] = useState<MarketIntelligence | null>(null);
  const [predictiveModels, setPredictiveModels] = useState<PredictiveModel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAnalyticsData();
  }, [businessId, timeRange]);

  const loadAnalyticsData = async () => {
    setIsLoading(true);
    try {
      // Load AI-generated business insights
      const aiInsights = await AIService.generateBusinessInsights({
        id: businessId,
        data: businessData
      });
      setInsights(aiInsights);

      // Simulate loading additional analytics data
      // In production, these would be real API calls
      // Empty state — populated when data source is connected
      setBIInsights([]);

      // Mock market intelligence
      // Empty state — populated when data source is connected
      setMarketIntel(null);

    } catch (error) {
      console.error('Failed to load analytics data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAnalyticsData();
    setRefreshing(false);
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'opportunity': return <TrendingUp className="w-5 h-5 text-green-600" />;
      case 'risk': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'optimization': return <Target className="w-5 h-5 text-blue-600" />;
      case 'trend': return <BarChart3 className="w-5 h-5 text-purple-600" />;
      case 'benchmark': return <Star className="w-5 h-5 text-yellow-600" />;
      default: return <Lightbulb className="w-5 h-5 text-gray-600" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTrendDirection = (direction: string, magnitude: number) => {
    const color = direction === 'growing' ? 'text-green-600' : 
                  direction === 'declining' ? 'text-red-600' : 'text-yellow-600';
    
    const Icon = direction === 'growing' ? ArrowUp :
                 direction === 'declining' ? ArrowDown : Minus;
    
    return (
      <div className={`flex items-center gap-1 ${color}`}>
        <Icon className="w-4 h-4" />
        <span className="text-sm font-medium">{magnitude}%</span>
      </div>
    );
  };

  const filteredInsights = insights.filter(insight => 
    selectedCategory === 'all' || insight.type === selectedCategory
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading AI analytics...</p>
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
            AI Analytics Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Comprehensive business intelligence powered by artificial intelligence
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="opportunity">Opportunities</SelectItem>
              <SelectItem value="risk">Risks</SelectItem>
              <SelectItem value="optimization">Optimizations</SelectItem>
              <SelectItem value="trend">Trends</SelectItem>
              <SelectItem value="benchmark">Benchmarks</SelectItem>
            </SelectContent>
          </Select>
          
          <Button 
            variant="outline" 
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-2 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Brain className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{insights.length}</p>
                <p className="text-sm text-muted-foreground">AI Insights</p>
              </div>
            </div>
            <div className="mt-2 text-xs text-muted-foreground">
              Generated in real-time
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {insights.filter(i => i.type === 'opportunity').length}
                </p>
                <p className="text-sm text-muted-foreground">Opportunities</p>
              </div>
            </div>
            <div className="mt-2 text-xs text-green-600">
              High potential identified
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {insights.filter(i => i.priority === 'critical' || i.priority === 'high').length}
                </p>
                <p className="text-sm text-muted-foreground">Critical Issues</p>
              </div>
            </div>
            <div className="mt-2 text-xs text-red-600">
              Require immediate attention
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Gauge className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">92%</p>
                <p className="text-sm text-muted-foreground">AI Confidence</p>
              </div>
            </div>
            <div className="mt-2 text-xs text-blue-600">
              Average accuracy score
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="insights" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
          <TabsTrigger value="business">Business Intelligence</TabsTrigger>
          <TabsTrigger value="market">Market Intelligence</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
        </TabsList>

        {/* AI Insights Tab */}
        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Insights List */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Latest AI Insights</h2>
              {filteredInsights.map((insight) => (
                <Card key={insight.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          {getInsightIcon(insight.type)}
                          <h4 className="font-semibold">{insight.title}</h4>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getPriorityColor(insight.priority)}>
                            {insight.priority}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {insight.confidence}% confidence
                          </Badge>
                        </div>
                      </div>

                      <p className="text-sm text-muted-foreground">{insight.description}</p>
                      
                      <div className="p-3 bg-muted/30 rounded-lg">
                        <p className="text-sm font-medium text-blue-800">{insight.impact}</p>
                      </div>

                      {insight.estimatedValue && (
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div className="text-center p-2 bg-green-50 rounded">
                            <DollarSign className="w-3 h-3 mx-auto mb-1 text-green-600" />
                            <p className="font-medium">{formatPrice(insight.estimatedValue.financial, 'USD')}</p>
                            <p className="text-green-600">Financial</p>
                          </div>
                          <div className="text-center p-2 bg-blue-50 rounded">
                            <Clock className="w-3 h-3 mx-auto mb-1 text-blue-600" />
                            <p className="font-medium">{insight.estimatedValue.timesSaved}h</p>
                            <p className="text-blue-600">Time Saved</p>
                          </div>
                          <div className="text-center p-2 bg-purple-50 rounded">
                            <Target className="w-3 h-3 mx-auto mb-1 text-purple-600" />
                            <p className="font-medium">{insight.estimatedValue.riskReduction}%</p>
                            <p className="text-purple-600">Risk Reduction</p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Generated: {insight.createdAt.toLocaleString()}</span>
                        <span>Type: {insight.type}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Insight Summary */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Insight Categories</h2>
              
              <Card>
                <CardHeader>
                  <CardTitle>Priority Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {['critical', 'high', 'medium', 'low'].map((priority) => {
                      const count = insights.filter(i => i.priority === priority).length;
                      const percentage = insights.length > 0 ? (count / insights.length) * 100 : 0;
                      return (
                        <div key={priority} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="capitalize">{priority}</span>
                            <span className="font-medium">{count} insights</span>
                          </div>
                          <Progress value={percentage} className="h-2" />
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Confidence Levels</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center space-y-2">
                    <div className="text-3xl font-bold text-primary">
                      {Math.round(insights.reduce((acc, i) => acc + i.confidence, 0) / insights.length || 0)}%
                    </div>
                    <p className="text-sm text-muted-foreground">Average AI Confidence</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="text-center p-2 bg-green-50 rounded">
                        <p className="font-medium">{insights.filter(i => i.confidence >= 80).length}</p>
                        <p className="text-green-600">High Confidence</p>
                      </div>
                      <div className="text-center p-2 bg-yellow-50 rounded">
                        <p className="font-medium">{insights.filter(i => i.confidence < 80).length}</p>
                        <p className="text-yellow-600">Moderate Confidence</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Business Intelligence Tab */}
        <TabsContent value="business" className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Business Intelligence Insights</h2>
            {biInsights.map((insight) => (
              <Card key={insight.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold">{insight.title}</h3>
                        <p className="text-muted-foreground">{insight.description}</p>
                      </div>
                      <Badge className={`${getPriorityColor(insight.type)} border-2`}>
                        {insight.type}
                      </Badge>
                    </div>

                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-800 mb-2">Key Insight</h4>
                      <p className="text-blue-700">{insight.insight}</p>
                    </div>

                    {insight.impact.financial && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                          <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-1" />
                          <p className="text-lg font-bold text-green-800">
                            {formatPrice(insight.impact.financial, 'USD')}
                          </p>
                          <p className="text-sm text-green-600">Financial Impact</p>
                        </div>
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                          <Activity className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                          <p className="text-sm font-medium text-blue-800">{insight.impact.operational}</p>
                        </div>
                        <div className="text-center p-3 bg-purple-50 rounded-lg">
                          <Target className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                          <p className="text-sm font-medium text-purple-800">{insight.impact.strategic}</p>
                        </div>
                      </div>
                    )}

                    <div>
                      <h4 className="font-medium mb-3">Recommendations</h4>
                      <div className="space-y-2">
                        {insight.recommendations.map((rec, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                            <div className="flex-1">
                              <p className="font-medium">{rec.action}</p>
                              <p className="text-sm text-muted-foreground">Expected: {rec.expectedOutcome}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={getPriorityColor(rec.priority)} variant="outline">
                                {rec.priority}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {rec.timeline}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm text-muted-foreground border-t pt-3">
                      <div className="flex items-center gap-4">
                        <span>Confidence: {insight.confidence}%</span>
                        <span>Sources: {insight.dataSource.length}</span>
                      </div>
                      <span>Updated: {insight.metadata.generatedAt.toLocaleDateString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Market Intelligence Tab */}
        <TabsContent value="market" className="space-y-6">
          {marketIntel && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Market Intelligence</h2>
                <Badge variant="outline">
                  {marketIntel.industry} • {marketIntel.region}
                </Badge>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Market Trends */}
                <Card>
                  <CardHeader>
                    <CardTitle>Market Trends</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {marketIntel.trends.map((trend, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <h4 className="font-medium">{trend.trend}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {trend.timeline.replace('_', ' ')}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                Relevance: {trend.relevance}%
                              </span>
                            </div>
                          </div>
                          {getTrendDirection(trend.direction, trend.magnitude)}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Opportunities & Threats */}
                <Card>
                  <CardHeader>
                    <CardTitle>Strategic Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2 text-green-800">Opportunities</h4>
                        {marketIntel.opportunities.map((opp, index) => (
                          <div key={index} className="p-3 bg-green-50 rounded-lg mb-2">
                            <p className="font-medium text-green-800">{opp.description}</p>
                            <div className="flex items-center gap-4 mt-1 text-sm">
                              <span>Potential: {opp.potential}%</span>
                              <span>Difficulty: {opp.difficulty}</span>
                              <span>Timeline: {opp.timeframe}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div>
                        <h4 className="font-medium mb-2 text-red-800">Threats</h4>
                        {marketIntel.threats.map((threat, index) => (
                          <div key={index} className="p-3 bg-red-50 rounded-lg mb-2">
                            <p className="font-medium text-red-800">{threat.description}</p>
                            <div className="flex items-center gap-4 mt-1 text-sm">
                              <span>Probability: {threat.probability}%</span>
                              <span>Impact: {threat.impact}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Competitors */}
              <Card>
                <CardHeader>
                  <CardTitle>Competitive Landscape</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {marketIntel.competitors.map((competitor, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold">{competitor.name}</h4>
                          <Badge variant="outline">
                            {competitor.marketShare}% market share
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <h5 className="font-medium text-green-800 mb-1">Strengths</h5>
                            <ul className="space-y-1">
                              {competitor.strengths.map((strength, idx) => (
                                <li key={idx} className="flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3 text-green-600" />
                                  <span>{strength}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div>
                            <h5 className="font-medium text-red-800 mb-1">Weaknesses</h5>
                            <ul className="space-y-1">
                              {competitor.weaknesses.map((weakness, idx) => (
                                <li key={idx} className="flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3 text-red-600" />
                                  <span>{weakness}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div>
                            <h5 className="font-medium text-blue-800 mb-1">Recent Moves</h5>
                            <ul className="space-y-1">
                              {competitor.recentMoves.map((move, idx) => (
                                <li key={idx} className="flex items-center gap-1">
                                  <Activity className="w-3 h-3 text-blue-600" />
                                  <span>{move}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* Predictions Tab */}
        <TabsContent value="predictions" className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Predictive Models</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Forecasting</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                    <div className="text-center">
                      <TrendingUp className="w-8 h-8 mx-auto mb-2" />
                      <p>Revenue prediction chart</p>
                      <p className="text-sm">AI-powered forecasting model</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Market Demand Prediction</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                    <div className="text-center">
                      <BarChart3 className="w-8 h-8 mx-auto mb-2" />
                      <p>Demand forecasting visualization</p>
                      <p className="text-sm">ML-driven market analysis</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Risk Assessment</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                    <div className="text-center">
                      <AlertTriangle className="w-8 h-8 mx-auto mb-2" />
                      <p>Risk prediction matrix</p>
                      <p className="text-sm">Predictive risk modeling</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Customer Behavior</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                    <div className="text-center">
                      <Users className="w-8 h-8 mx-auto mb-2" />
                      <p>Behavior prediction model</p>
                      <p className="text-sm">Customer analytics & insights</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AIAnalyticsDashboard;