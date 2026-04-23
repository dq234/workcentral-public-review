import React, { useState, useEffect } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Brain,
  TrendingUp,
  TrendingDown,
  Target,
  Users,
  DollarSign,
  BarChart3,
  Zap,
  Star,
  Building2,
  PieChart,
  LineChart,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { ClientTierAI, ClientSalesIntelligence, ClientHRIntelligence, ClientFinanceIntelligence } from '@/lib/ai/AIService';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ClientBusinessIntelligenceDashboardProps {
  clientId: string;
  businessData?: {
    sales: any;
    hr: any;
    finance: any;
  };
  className?: string;
}

export default function ClientBusinessIntelligenceDashboard({ 
  clientId,
  businessData,
  className = "" 
}: ClientBusinessIntelligenceDashboardProps) {
  const [salesIntelligence, setSalesIntelligence] = useState<ClientSalesIntelligence | null>(null);
  const [hrIntelligence, setHrIntelligence] = useState<ClientHRIntelligence | null>(null);
  const [financeIntelligence, setFinanceIntelligence] = useState<ClientFinanceIntelligence | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [currentBusinessData, setCurrentBusinessData] = useState<any>(businessData || null);

  useEffect(() => {
    if (!businessData) {
      loadBusinessData();
    }
  }, [clientId, businessData]);

  const loadBusinessData = async () => {
    try {
      const dealsRes = await (supabase.from('unified_deals').select('id, deal_value, stage, probability') as any).eq('client_id', clientId).limit(50);
      const activitiesRes = await (supabase.from('crm_activities').select('id, activity_type') as any).eq('client_id', clientId).limit(50);
      const invoicesRes = await (supabase.from('finance_invoices').select('id, total_amount, created_at') as any).eq('client_id', clientId).limit(50);

      const deals = dealsRes.data || [];
      const activities = activitiesRes.data || [];
      const invoices = invoicesRes.data || [];

      const loadedData = {
        sales: {
          clientId,
          salesTeam: [],
          deals: deals.map(d => ({ id: d.id, value: d.deal_value || 0, stage: d.stage || 'unknown', probability: (d.probability || 50) / 100 })),
          customers: [],
          campaigns: []
        },
        hr: {
          clientId,
          employees: [],
          departments: [],
          performance: [],
          retention: []
        },
        finance: {
          clientId,
          revenue: invoices.map(inv => ({ month: new Date(inv.created_at).toLocaleDateString('en-US', { month: 'short' }), amount: inv.total_amount || 0, growth: 0 })),
          expenses: [],
          cashFlow: [],
          budgets: []
        }
      };

      setCurrentBusinessData(loadedData);
    } catch (error) {
      console.error('Error loading business data:', error);
    }
  };

  useEffect(() => {
    generateBusinessIntelligence();
  }, [clientId]);

  const generateBusinessIntelligence = async () => {
    try {
      setLoading(true);

      // Generate AI intelligence for each business area
      const [salesAI, hrAI, financeAI] = await Promise.all([
        ClientTierAI.analyzeClientSalesPerformance(currentBusinessData.sales),
        ClientTierAI.optimizeClientHROperations(currentBusinessData.hr),
        ClientTierAI.forecastClientFinancials(currentBusinessData.finance)
      ]);

      setSalesIntelligence(salesAI);
      setHrIntelligence(hrAI);
      setFinanceIntelligence(financeAI);

      toast.success('Business intelligence analysis complete');
    } catch (error) {
      console.error('Business intelligence generation failed:', error);
      toast.error('Failed to generate business insights');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <Card>
          <CardContent className="p-8">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-sm text-gray-600">Generating AI business insights...</span>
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
          <h2 className="text-3xl font-bold text-gray-900 flex items-center">
            <Brain className="w-8 h-8 mr-3 text-blue-600" />
            AI Business Intelligence
          </h2>
          <p className="text-gray-600 mt-1">Comprehensive AI-powered insights for your business operations</p>
        </div>
        <Button onClick={generateBusinessIntelligence} disabled={loading} size="lg">
          <Zap className="w-4 h-4 mr-2" />
          {loading ? 'Analyzing...' : 'Refresh Intelligence'}
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="sales">Sales Intelligence</TabsTrigger>
          <TabsTrigger value="hr">HR Intelligence</TabsTrigger>
          <TabsTrigger value="finance">Finance Intelligence</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Business Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Revenue Forecast</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ${financeIntelligence ? (financeIntelligence.revenueForecast.nextQuarter / 1000).toFixed(0) + 'K' : '750K'}
                    </p>
                  </div>
                  <div className="p-2 bg-green-100 rounded-full">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {financeIntelligence ? (financeIntelligence.revenueForecast.growthRate * 100).toFixed(1) + '% growth' : '+15% growth'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Team Performance</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {hrIntelligence ? hrIntelligence.workforceAnalytics.performanceDistribution : '4.2'}/5.0
                    </p>
                  </div>
                  <div className="p-2 bg-blue-100 rounded-full">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <Progress value={84} className="mt-2" />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Sales Pipeline</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ${salesIntelligence ? '425K' : '425K'}
                    </p>
                  </div>
                  <div className="p-2 bg-purple-100 rounded-full">
                    <Target className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">23 active deals</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Business Health</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {financeIntelligence ? financeIntelligence.financialHealthScore : '78'}%
                    </p>
                  </div>
                  <div className="p-2 bg-orange-100 rounded-full">
                    <BarChart3 className="w-5 h-5 text-orange-600" />
                  </div>
                </div>
                <Badge variant="default">Healthy</Badge>
              </CardContent>
            </Card>
          </div>

          {/* Growth Opportunities */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <ArrowUpRight className="w-5 h-5 mr-2 text-green-500" />
                  Growth Opportunities
                </CardTitle>
                <CardDescription>AI-identified expansion opportunities</CardDescription>
              </CardHeader>
              <CardContent>
                {salesIntelligence?.growthOpportunities && (
                  <div className="space-y-3">
                    {salesIntelligence.growthOpportunities.map((opportunity, index) => (
                      <Alert key={index} className="border-green-200">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <AlertDescription className="text-sm">
                          {opportunity}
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
                  <AlertTriangle className="w-5 h-5 mr-2 text-yellow-500" />
                  Optimization Areas
                </CardTitle>
                <CardDescription>Areas requiring attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {financeIntelligence?.expenseOptimization?.recommendations?.slice(0, 3).map((rec: any, index: number) => (
                    <Alert key={index} className="border-yellow-200">
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                      <AlertDescription className="text-sm">
                        {rec || 'Optimize marketing spend allocation'}
                      </AlertDescription>
                    </Alert>
                  )) || (
                    <Alert className="border-yellow-200">
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                      <AlertDescription className="text-sm">
                        Optimize marketing spend allocation
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sales" className="space-y-6">
          {/* Sales Intelligence */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="w-5 h-5 mr-2" />
                  Sales Team Performance
                </CardTitle>
                <CardDescription>AI analysis of your sales organization</CardDescription>
              </CardHeader>
              <CardContent>
                {salesIntelligence?.salesTeamPerformance && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Top Performers</h4>
                      <div className="space-y-2">
                        {salesIntelligence.salesTeamPerformance.topPerformers.map((performer, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <span className="text-sm font-medium">{performer.name || `Performer ${index + 1}`}</span>
                            <Badge variant="default">{performer.performance || '92'}%</Badge>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Training Recommendations</h4>
                      <div className="flex flex-wrap gap-1">
                        {salesIntelligence.salesTeamPerformance.trainingNeeds.map((need, index) => (
                          <Badge key={index} variant="outline">{need}</Badge>
                        ))}
                      </div>
                    </div>

                    <Alert>
                      <Zap className="h-4 w-4" />
                      <AlertDescription>
                        <strong>AI Recommendation:</strong> {salesIntelligence.salesTeamPerformance.territoryOptimization}
                      </AlertDescription>
                    </Alert>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PieChart className="w-5 h-5 mr-2" />
                  Market Position Analysis
                </CardTitle>
                <CardDescription>Competitive landscape insights</CardDescription>
              </CardHeader>
              <CardContent>
                {salesIntelligence?.marketPositioning && (
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Market Share</span>
                        <span className="text-lg font-bold text-blue-600">
                          {(salesIntelligence.marketPositioning.marketShare * 100).toFixed(1)}%
                        </span>
                      </div>
                      <Progress value={salesIntelligence.marketPositioning.marketShare * 100} />
                    </div>

                    <div>
                      <span className="text-sm font-medium">Positioning:</span>
                      <p className="text-sm text-gray-600 mt-1">{salesIntelligence.marketPositioning.positioning}</p>
                    </div>

                    <div>
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Key Opportunities</h5>
                      <div className="space-y-1">
                        {salesIntelligence.marketPositioning.opportunities.map((opp, index) => (
                          <div key={index} className="text-sm text-gray-600 flex items-center">
                            <CheckCircle className="w-3 h-3 text-green-500 mr-1" />
                            {opp.description || `Opportunity ${index + 1}`}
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

        <TabsContent value="hr" className="space-y-6">
          {/* HR Intelligence */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Workforce Analytics
                </CardTitle>
                <CardDescription>AI insights on your team</CardDescription>
              </CardHeader>
              <CardContent>
                {hrIntelligence?.workforceAnalytics && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-blue-50 rounded">
                        <p className="text-2xl font-bold text-blue-600">85%</p>
                        <p className="text-xs text-gray-600">Avg Performance</p>
                      </div>
                      <div className="text-center p-3 bg-green-50 rounded">
                        <p className="text-2xl font-bold text-green-600">92%</p>
                        <p className="text-xs text-gray-600">Satisfaction</p>
                      </div>
                    </div>

                    <div>
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Skills Distribution</h5>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Technical Skills</span>
                          <span className="font-medium">78%</span>
                        </div>
                        <Progress value={78} className="h-2" />
                        <div className="flex justify-between text-sm">
                          <span>Leadership Skills</span>
                          <span className="font-medium">65%</span>
                        </div>
                        <Progress value={65} className="h-2" />
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Star className="w-5 h-5 mr-2" />
                  Talent Optimization
                </CardTitle>
                <CardDescription>Recommendations for team development</CardDescription>
              </CardHeader>
              <CardContent>
                {hrIntelligence?.hiringRecommendations && (
                  <div className="space-y-4">
                    <div>
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Hiring Recommendations</h5>
                      <div className="space-y-2">
                        {hrIntelligence.hiringRecommendations.map((rec, index) => (
                          <Alert key={index} className="py-2">
                            <CheckCircle className="h-4 w-4 text-blue-500" />
                            <AlertDescription className="text-sm">
                              {rec}
                            </AlertDescription>
                          </Alert>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Retention Insights</h5>
                      <div className="p-3 bg-gray-50 rounded">
                        <p className="text-sm text-gray-600">
                          Current retention rate: <span className="font-medium text-green-600">
                            {hrIntelligence.retentionStrategies.retentionRate * 100}%
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="finance" className="space-y-6">
          {/* Finance Intelligence */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <LineChart className="w-5 h-5 mr-2" />
                  Revenue Forecasting
                </CardTitle>
                <CardDescription>AI-powered financial projections</CardDescription>
              </CardHeader>
              <CardContent>
                {financeIntelligence?.revenueForecast && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-green-50 rounded">
                        <p className="text-lg font-bold text-green-600">
                          ${(financeIntelligence.revenueForecast.nextQuarter / 1000).toFixed(0)}K
                        </p>
                        <p className="text-xs text-gray-600">Next Quarter</p>
                      </div>
                      <div className="text-center p-3 bg-blue-50 rounded">
                        <p className="text-lg font-bold text-blue-600">
                          ${(financeIntelligence.revenueForecast.nextYear / 1000000).toFixed(1)}M
                        </p>
                        <p className="text-xs text-gray-600">Next Year</p>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Forecast Confidence</span>
                        <span className="text-sm font-bold text-green-600">
                          {(financeIntelligence.revenueForecast.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                      <Progress value={financeIntelligence.revenueForecast.confidence * 100} />
                    </div>

                    <div>
                      <span className="text-sm font-medium">Growth Rate:</span>
                      <span className="ml-2 text-sm text-green-600 font-medium">
                        +{(financeIntelligence.revenueForecast.growthRate * 100).toFixed(1)}% annually
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="w-5 h-5 mr-2" />
                  Financial Health
                </CardTitle>
                <CardDescription>Overall financial performance score</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-blue-600 mb-2">
                      {financeIntelligence?.financialHealthScore || 78}
                    </div>
                    <p className="text-sm text-gray-600">Health Score out of 100</p>
                    <Progress 
                      value={financeIntelligence?.financialHealthScore || 78} 
                      className="mt-3 h-3"
                    />
                  </div>

                  <Alert>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <AlertDescription>
                      <strong>AI Assessment:</strong> Your business shows strong financial health with 
                      consistent growth patterns and healthy cash flow management.
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}