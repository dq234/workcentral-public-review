import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Target, 
  Zap, 
  BarChart3, 
  PieChart, 
  LineChart,
  DollarSign,
  Mail,
  MousePointer,
  Eye,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Megaphone,
  Brain,
  Lightbulb,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import {
  LineChart as RechartsLineChart,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  Line
} from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface DashboardMetrics {
  sales: {
    revenue: number;
    revenueGrowth: number;
    deals: number;
    pipeline: number;
    conversion: number;
    avgDealSize: number;
  };
  marketing: {
    leads: number;
    leadGrowth: number;
    campaigns: number;
    campaignROI: number;
    emailOpenRate: number;
    clickRate: number;
  };
  combined: {
    costPerLead: number;
    leadToSale: number;
    customerLifetimeValue: number;
    marketingInfluencedRevenue: number;
  };
}

interface AIInsight {
  id: string;
  type: 'opportunity' | 'risk' | 'recommendation';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  confidence: number;
  actionItems: string[];
}

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))'];

const EnhancedSalesMarketingDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [funnelData, setFunnelData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch dashboard data from real DB tables
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch real deals and campaigns
      const [dealsRes, campaignsRes, metricsRes] = await Promise.all([
        supabase.from('crm_deals').select('*').limit(200),
        supabase.from('marketing_campaigns').select('*').limit(100),
        supabase.from('campaign_metrics').select('*').limit(200),
      ]);

      const deals = dealsRes.data || [];
      const campaigns = campaignsRes.data || [];
      const metrics = metricsRes.data || [];

      const totalRevenue = deals.filter(d => d.status === 'won').reduce((s, d) => s + (d.deal_value || 0), 0);
      const totalLeads = metrics.reduce((s, m) => s + (m.conversions || 0), 0);
      const totalSpend = metrics.reduce((s, m) => s + (m.cost || 0), 0);
      const openDeals = deals.filter(d => d.status !== 'won' && d.status !== 'lost');
      const pipelineValue = openDeals.reduce((s, d) => s + (d.deal_value || 0), 0);
      const wonDeals = deals.filter(d => d.status === 'won');
      const avgDealSize = wonDeals.length > 0 ? totalRevenue / wonDeals.length : 0;
      const conversionRate = deals.length > 0 ? (wonDeals.length / deals.length) * 100 : 0;

      const activeCampaigns = campaigns.filter(c => c.status === 'active');
      const totalBudget = campaigns.reduce((s, c) => s + (c.budget || 0), 0);
      const campaignROI = totalSpend > 0 ? ((totalRevenue - totalSpend) / totalSpend) * 100 : 0;
      const costPerLead = totalLeads > 0 ? totalSpend / totalLeads : 0;

      const realMetrics: DashboardMetrics = {
        sales: {
          revenue: totalRevenue,
          revenueGrowth: 0,
          deals: deals.length,
          pipeline: pipelineValue,
          conversion: conversionRate,
          avgDealSize,
        },
        marketing: {
          leads: totalLeads,
          leadGrowth: 0,
          campaigns: campaigns.length,
          campaignROI,
          emailOpenRate: 0,
          clickRate: 0,
        },
        combined: {
          costPerLead,
          leadToSale: deals.length > 0 && totalLeads > 0 ? (wonDeals.length / totalLeads) * 100 : 0,
          customerLifetimeValue: avgDealSize * 3,
          marketingInfluencedRevenue: totalRevenue * 0.7,
        },
      };

      // Build real insights from data patterns
      const realInsights: AIInsight[] = [];
      if (openDeals.length > 0) {
        realInsights.push({
          id: '1',
          type: 'opportunity',
          title: `${openDeals.length} Open Deals in Pipeline`,
          description: `Total pipeline value: $${pipelineValue.toLocaleString()}`,
          impact: pipelineValue > 100000 ? 'high' : 'medium',
          confidence: 95,
          actionItems: ['Review stagnant deals', 'Prioritize high-value opportunities', 'Schedule follow-ups'],
        });
      }
      if (conversionRate < 20 && deals.length > 5) {
        realInsights.push({
          id: '2',
          type: 'risk',
          title: 'Low Conversion Rate',
          description: `Current conversion rate is ${conversionRate.toFixed(1)}%`,
          impact: 'high',
          confidence: 90,
          actionItems: ['Review qualification criteria', 'Improve sales process', 'Provide targeted training'],
        });
      }

      // Build funnel from real data
      const realFunnelData = [
        { stage: 'Leads', value: totalLeads || 0, color: COLORS[0] },
        { stage: 'Deals', value: deals.length, color: COLORS[1] },
        { stage: 'Won', value: wonDeals.length, color: COLORS[2] },
      ];

      setMetrics(realMetrics);
      setInsights(realInsights);
      setPerformanceData([]);
      setFunnelData(realFunnelData);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const renderMetricCard = (title: string, value: string | number, icon: React.ReactNode, color: string, change?: number) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {change !== undefined && (
              <div className={`flex items-center mt-2 text-sm ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {change >= 0 ? <ArrowUpRight className="h-4 w-4 mr-1" /> : <ArrowDownRight className="h-4 w-4 mr-1" />}
                {Math.abs(change)}%
              </div>
            )}
          </div>
          <div className={`p-3 rounded-full ${color}`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderInsightCard = (insight: AIInsight) => (
    <Card key={insight.id} className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {insight.type === 'opportunity' && <Lightbulb className="h-5 w-5 text-green-600" />}
            {insight.type === 'risk' && <AlertTriangle className="h-5 w-5 text-red-600" />}
            {insight.type === 'recommendation' && <Brain className="h-5 w-5 text-blue-600" />}
            <CardTitle className="text-lg">{insight.title}</CardTitle>
          </div>
          <Badge variant={insight.impact === 'high' ? 'destructive' : insight.impact === 'medium' ? 'default' : 'secondary'}>
            {insight.impact} impact
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground mb-4">{insight.description}</p>
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm">AI Confidence</span>
            <span className="text-sm font-medium">{insight.confidence}%</span>
          </div>
          <Progress value={insight.confidence} className="h-2" />
        </div>
        <div>
          <p className="text-sm font-medium mb-2">Recommended Actions:</p>
          <ul className="text-sm text-muted-foreground space-y-1">
            {insight.actionItems.map((action, index) => (
              <li key={index} className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                {action}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );

  if (loading || !metrics) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex items-center gap-2">
          <Activity className="h-6 w-6 animate-spin" />
          <span>Loading enhanced analytics...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Sales & Marketing Intelligence</h1>
          <p className="text-muted-foreground">AI-powered insights and unified analytics</p>
        </div>
        <Button onClick={fetchDashboardData} className="gap-2">
          <Activity className="h-4 w-4" />
          Refresh Data
        </Button>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid grid-cols-4 max-w-2xl">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
          <TabsTrigger value="funnel">Conversion Funnel</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {renderMetricCard(
              "Total Revenue",
              `$${(metrics.sales.revenue / 1000000).toFixed(1)}M`,
              <DollarSign className="h-6 w-6 text-white" />,
              "bg-gradient-to-br from-green-500 to-green-600",
              metrics.sales.revenueGrowth
            )}
            {renderMetricCard(
              "Marketing Leads",
              metrics.marketing.leads.toLocaleString(),
              <Users className="h-6 w-6 text-white" />,
              "bg-gradient-to-br from-blue-500 to-blue-600",
              metrics.marketing.leadGrowth
            )}
            {renderMetricCard(
              "Conversion Rate",
              `${metrics.sales.conversion}%`,
              <Target className="h-6 w-6 text-white" />,
              "bg-gradient-to-br from-purple-500 to-purple-600"
            )}
            {renderMetricCard(
              "Campaign ROI",
              `${metrics.marketing.campaignROI}%`,
              <TrendingUp className="h-6 w-6 text-white" />,
              "bg-gradient-to-br from-orange-500 to-orange-600"
            )}
          </div>

          {/* Performance Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue vs Marketing Spend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="month" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Legend />
                      <Bar yAxisId="left" dataKey="sales" name="Sales Revenue" fill="hsl(var(--primary))" />
                      <Line yAxisId="right" type="monotone" dataKey="marketing" name="Marketing Spend" stroke="hsl(var(--secondary))" strokeWidth={3} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Lead Generation Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="leads" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Combined Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {renderMetricCard(
              "Cost Per Lead",
              `$${metrics.combined.costPerLead}`,
              <DollarSign className="h-5 w-5 text-white" />,
              "bg-gradient-to-br from-cyan-500 to-cyan-600"
            )}
            {renderMetricCard(
              "Lead to Sale %",
              `${metrics.combined.leadToSale}%`,
              <Target className="h-5 w-5 text-white" />,
              "bg-gradient-to-br from-indigo-500 to-indigo-600"
            )}
            {renderMetricCard(
              "Customer LTV",
              `$${(metrics.combined.customerLifetimeValue / 1000).toFixed(0)}K`,
              <TrendingUp className="h-5 w-5 text-white" />,
              "bg-gradient-to-br from-pink-500 to-pink-600"
            )}
            {renderMetricCard(
              "Marketing Influenced Revenue",
              `$${(metrics.combined.marketingInfluencedRevenue / 1000).toFixed(0)}K`,
              <Megaphone className="h-5 w-5 text-white" />,
              "bg-gradient-to-br from-teal-500 to-teal-600"
            )}
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Performance Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="deals" name="Deals Closed" fill="hsl(var(--primary))" />
                      <Bar dataKey="leads" name="Leads Generated" fill="hsl(var(--secondary))" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Revenue Growth Trajectory</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsLineChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="sales" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={3}
                        dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 6 }}
                      />
                    </RechartsLineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid gap-6">
            {insights.map(renderInsightCard)}
          </div>
        </TabsContent>

        <TabsContent value="funnel" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Conversion Funnel</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart layout="horizontal" data={funnelData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis type="number" />
                      <YAxis dataKey="stage" type="category" width={80} />
                      <Tooltip />
                      <Bar dataKey="value" fill="hsl(var(--primary))" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Funnel Conversion Rates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {funnelData.map((stage, index) => {
                    const nextStage = funnelData[index + 1];
                    const conversionRate = nextStage ? (nextStage.value / stage.value) * 100 : 0;
                    
                    return (
                      <div key={stage.stage} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h4 className="font-medium">{stage.stage}</h4>
                          <p className="text-sm text-muted-foreground">{stage.value.toLocaleString()} users</p>
                        </div>
                        {nextStage && (
                          <div className="text-right">
                            <p className="font-medium text-lg">{conversionRate.toFixed(1)}%</p>
                            <p className="text-sm text-muted-foreground">conversion</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedSalesMarketingDashboard;