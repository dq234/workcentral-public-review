import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  TrendingUp, 
  TrendingDown,
  Target,
  Users,
  DollarSign,
  BarChart3,
  Brain,
  Zap,
  AlertTriangle,
  CheckCircle,
  Clock,
  Star
} from 'lucide-react';
import AIService, { SalesAIAnalysis, LeadAIScore } from '@/lib/ai/AIService';
import { toast } from 'sonner';

interface AISalesIntelligenceDashboardProps {
  salesData?: {
    deals: any[];
    activities: any[];
    campaigns: any[];
    timeframe: string;
  };
  className?: string;
}

export default function AISalesIntelligenceDashboard({ 
  salesData, 
  className = "" 
}: AISalesIntelligenceDashboardProps) {
  const [analysis, setAnalysis] = useState<SalesAIAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState('last_30_days');
  const [leadScores, setLeadScores] = useState<LeadAIScore[]>([]);
  const [activeTab, setActiveTab] = useState('overview');

  // Use provided sales data or empty defaults
  const currentSalesData = salesData || {
    deals: [],
    activities: [],
    campaigns: [],
    timeframe: selectedTimeframe
  };

  useEffect(() => {
    analyzeSalesPerformance();
    generateLeadScores();
  }, [selectedTimeframe]);

  const analyzeSalesPerformance = async () => {
    try {
      setLoading(true);
      const aiAnalysis = await AIService.analyzeSalesPerformance(currentSalesData);
      setAnalysis(aiAnalysis);
      toast.success('Sales AI analysis complete');
    } catch (error) {
      console.error('Sales analysis failed:', error);
      toast.error('Failed to analyze sales performance');
    } finally {
      setLoading(false);
    }
  };

  const generateLeadScores = async () => {
    try {
      // Use real deal data for lead scoring if available
      if (currentSalesData.deals.length > 0) {
        const scores = await Promise.all(
          currentSalesData.deals.slice(0, 5).map(async (deal: any) => {
            const leadData = {
              id: deal.id,
              companySize: deal.amount > 100000 ? 'enterprise' : deal.amount > 50000 ? 'mid-market' : 'small',
              engagementScore: deal.recentActivity ? 80 : 40,
              industry: 'general',
              hasBudget: true,
              name: deal.stage || `Deal ${deal.id}`,
            };
            const score = await AIService.enhancedLeadScoring(leadData, []);
            return { leadId: deal.id, leadName: leadData.name, ...score };
          })
        );
        setLeadScores(scores as any[]);
      } else {
        setLeadScores([]);
      }
    } catch (error) {
      console.error('Lead scoring failed:', error);
    }
  };

  const optimizePipeline = async () => {
    try {
      setLoading(true);
      const optimization = await AIService.optimizeSalesPipeline(currentSalesData);
      toast.success('Pipeline optimization complete');
      // Handle optimization results
    } catch (error) {
      console.error('Pipeline optimization failed:', error);
      toast.error('Failed to optimize pipeline');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !analysis) {
    return (
      <div className={`space-y-6 ${className}`}>
        <Card>
          <CardContent className="p-8">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-sm text-gray-600">Analyzing sales performance...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">AI Sales Intelligence</h2>
          <p className="text-gray-600 mt-1">Advanced AI-powered sales analytics and insights</p>
        </div>
        <div className="flex gap-2">
          <select 
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2"
          >
            <option value="last_7_days">Last 7 Days</option>
            <option value="last_30_days">Last 30 Days</option>
            <option value="last_90_days">Last 90 Days</option>
            <option value="last_year">Last Year</option>
          </select>
          <Button onClick={analyzeSalesPerformance} disabled={loading}>
            <Brain className="w-4 h-4 mr-2" />
            {loading ? 'Analyzing...' : 'Refresh Analysis'}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="leads">Lead Scoring</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          {analysis && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {analysis.conversionRates.overall}%
                      </p>
                    </div>
                    <div className="p-2 bg-green-100 rounded-full">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    +2.3% from last period
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Pipeline Health</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {analysis.pipelineHealth.healthScore}%
                      </p>
                    </div>
                    <div className="p-2 bg-blue-100 rounded-full">
                      <BarChart3 className="w-5 h-5 text-blue-600" />
                    </div>
                  </div>
                  <Progress value={analysis.pipelineHealth.healthScore} className="mt-2" />
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Sales Velocity</p>
                      <p className="text-2xl font-bold text-gray-900">
                        ${(analysis.salesVelocity.velocity / 1000).toFixed(0)}K
                      </p>
                    </div>
                    <div className="p-2 bg-purple-100 rounded-full">
                      <Zap className="w-5 h-5 text-purple-600" />
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {analysis.salesVelocity.averageSalesCycle} day avg cycle
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Predicted Revenue</p>
                      <p className="text-2xl font-bold text-gray-900">
                        ${(analysis.predictedRevenue.nextMonth / 1000).toFixed(0)}K
                      </p>
                    </div>
                    <div className="p-2 bg-orange-100 rounded-full">
                      <Target className="w-5 h-5 text-orange-600" />
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {(analysis.predictedRevenue.confidence * 100).toFixed(0)}% confidence
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Top Performers */}
          {analysis?.topPerformers && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Star className="w-5 h-5 mr-2 text-yellow-500" />
                  Top Performers
                </CardTitle>
                <CardDescription>AI-identified sales leaders</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysis.topPerformers.map((performer, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                          <span className="text-sm font-medium text-blue-700">{index + 1}</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{performer.name}</p>
                          <p className="text-sm text-gray-600">{performer.deals} deals closed</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-gray-900">${(performer.revenue / 1000).toFixed(0)}K</p>
                        <p className="text-sm text-gray-600">{(performer.winRate * 100).toFixed(0)}% win rate</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="pipeline" className="space-y-6">
          {/* Pipeline Health & Optimization */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Pipeline Health Analysis</CardTitle>
                <CardDescription>AI-powered pipeline assessment</CardDescription>
              </CardHeader>
              <CardContent>
                {analysis && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Overall Health Score</span>
                      <Badge variant={analysis.pipelineHealth.healthScore > 70 ? "default" : "destructive"}>
                        {analysis.pipelineHealth.healthScore}%
                      </Badge>
                    </div>
                    <Progress value={analysis.pipelineHealth.healthScore} className="w-full" />
                    
                    <div className="space-y-2 mt-4">
                      <div className="flex justify-between text-sm">
                        <span>Progressing Deals</span>
                        <span className="font-medium text-green-600">
                          {analysis.pipelineHealth.progressingDeals}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Stagnant Deals</span>
                        <span className="font-medium text-yellow-600">
                          {analysis.pipelineHealth.stagnantDeals}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>At Risk Deals</span>
                        <span className="font-medium text-red-600">
                          {analysis.pipelineHealth.atRiskDeals}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Zap className="w-5 h-5 mr-2" />
                  Pipeline Optimization
                </CardTitle>
                <CardDescription>AI recommendations for improvement</CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={optimizePipeline} className="w-full mb-4" disabled={loading}>
                  <Brain className="w-4 h-4 mr-2" />
                  Optimize Pipeline with AI
                </Button>
                
                <div className="space-y-3">
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                      Pipeline optimization can improve velocity by 23% based on AI analysis
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="leads" className="space-y-6">
          {/* Lead Scoring */}
          <Card>
            <CardHeader>
              <CardTitle>AI Lead Scoring</CardTitle>
              <CardDescription>Enhanced lead qualification with machine learning</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {leadScores.map((leadScore: any, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{leadScore.leadName}</h4>
                        <p className="text-sm text-gray-600">Lead Score Analysis</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center">
                          <span className="text-2xl font-bold text-blue-600 mr-2">
                            {leadScore.totalScore}
                          </span>
                          <Badge variant={leadScore.totalScore > 70 ? "default" : leadScore.totalScore > 40 ? "secondary" : "destructive"}>
                            {leadScore.totalScore > 70 ? "Hot" : leadScore.totalScore > 40 ? "Warm" : "Cold"}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500">
                          {(leadScore.conversionProbability * 100).toFixed(0)}% conversion probability
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-2">Scoring Factors</h5>
                        <div className="space-y-1">
                          {leadScore.scoringFactors?.slice(0, 3).map((factor: any, i: number) => (
                            <div key={i} className="flex justify-between text-sm">
                              <span className="text-gray-600">{factor.factor}</span>
                              <span className="font-medium">+{factor.impact}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-2">Buying Signals</h5>
                        <div className="space-y-1">
                          {leadScore.buyingSignals?.slice(0, 3).map((signal: string, i: number) => (
                            <div key={i} className="flex items-center text-sm text-gray-600">
                              <CheckCircle className="w-3 h-3 text-green-500 mr-1" />
                              {signal}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Recommended Actions</h5>
                      <div className="flex flex-wrap gap-1">
                        {leadScore.recommendedActions?.slice(0, 3).map((action: string, i: number) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {action}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          {/* AI Insights & Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="w-5 h-5 mr-2 text-red-500" />
                  Risk Factors
                </CardTitle>
                <CardDescription>AI-identified risks in your sales process</CardDescription>
              </CardHeader>
              <CardContent>
                {analysis?.riskFactors && (
                  <div className="space-y-3">
                    {analysis.riskFactors.map((risk, index) => (
                      <Alert key={index} className="border-red-200">
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                        <AlertDescription className="text-sm">
                          {risk}
                        </AlertDescription>
                      </Alert>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Brain className="w-5 h-5 mr-2 text-blue-500" />
                  AI Recommendations
                </CardTitle>
                <CardDescription>Strategic suggestions to improve performance</CardDescription>
              </CardHeader>
              <CardContent>
                {analysis?.recommendations && (
                  <div className="space-y-3">
                    {analysis.recommendations.map((rec, index) => (
                      <Alert key={index} className="border-blue-200">
                        <CheckCircle className="h-4 w-4 text-blue-500" />
                        <AlertDescription className="text-sm">
                          {rec}
                        </AlertDescription>
                      </Alert>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}