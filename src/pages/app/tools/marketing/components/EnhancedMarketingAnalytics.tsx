import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Mail,
  MousePointer,
  Eye,
  Users,
  TrendingUp,
  TrendingDown,
  Target,
  DollarSign,
  Megaphone,
  BarChart3,
  PieChart,
  Activity,
  Calendar,
  Clock,
  Zap,
  Star,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import {
  LineChart,
  Line,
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
  ComposedChart
} from 'recharts';
import { useMarketingManager } from '@/hooks/useMarketingManager';
import { toast } from 'sonner';

interface CampaignMetrics {
  totalCampaigns: number;
  activeCampaigns: number;
  totalBudget: number;
  totalSpent: number;
  avgROI: number;
  totalLeads: number;
  avgCostPerLead: number;
  conversionRate: number;
}

interface ChannelPerformance {
  channel: string;
  leads: number;
  conversions: number;
  spend: number;
  roi: number;
  cpl: number;
}

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))'];

const EnhancedMarketingAnalytics: React.FC = () => {
  const { campaigns, performance, loading } = useMarketingManager();
  const [metrics, setMetrics] = useState<CampaignMetrics | null>(null);
  const [channelData, setChannelData] = useState<ChannelPerformance[]>([]);
  const [campaignTrends, setCampaignTrends] = useState<any[]>([]);
  const [topCampaigns, setTopCampaigns] = useState<any[]>([]);

  // Fetch campaign_metrics from DB
  const { data: dbMetrics = [] } = useQuery({
    queryKey: ['campaign-metrics-analytics'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaign_metrics')
        .select('*')
        .order('metric_date', { ascending: true });
      if (error) { console.error('Error fetching campaign metrics:', error); return []; }
      return data || [];
    },
  });

  useEffect(() => {
    if (campaigns && performance) {
      const calculatedMetrics: CampaignMetrics = {
        totalCampaigns: campaigns.length,
        activeCampaigns: campaigns.filter(c => c.status === 'active').length,
        totalBudget: campaigns.reduce((sum, c) => sum + (c.budget || 0), 0),
        totalSpent: campaigns.reduce((sum, c) => sum + (c.spent || 0), 0),
        avgROI: performance.average_roi || 0,
        totalLeads: performance.total_leads || 0,
        avgCostPerLead: dbMetrics.length > 0 
          ? Math.round(dbMetrics.reduce((s, m) => s + (m.cost || 0), 0) / Math.max(1, dbMetrics.reduce((s, m) => s + (m.conversions || 0), 0)))
          : 47,
        conversionRate: dbMetrics.length > 0
          ? parseFloat((dbMetrics.reduce((s, m) => s + (m.conversions || 0), 0) / Math.max(1, dbMetrics.reduce((s, m) => s + (m.clicks || 0), 0)) * 100).toFixed(1))
          : 15.8
      };

      // Compute channel performance from real metrics
      const channelMap = new Map<string, ChannelPerformance>();
      dbMetrics.forEach(m => {
        const cur = channelMap.get(m.channel) || { channel: m.channel, leads: 0, conversions: 0, spend: 0, roi: 0, cpl: 0 };
        cur.leads += m.impressions || 0;
        cur.conversions += m.conversions || 0;
        cur.spend += m.cost || 0;
        channelMap.set(m.channel, cur);
      });
      const channelPerf = Array.from(channelMap.values()).map(c => ({
        ...c,
        roi: c.spend > 0 ? Math.round(((c.conversions * 100) / c.spend) * 100) : 0,
        cpl: c.conversions > 0 ? Math.round(c.spend / c.conversions) : 0,
      }));

      // Compute campaign trends from real metrics
      const monthMap = new Map<string, { leads: number; conversions: number; spend: number; roi: number }>();
      dbMetrics.forEach(m => {
        const month = new Date(m.metric_date).toLocaleDateString('en-US', { month: 'short' });
        const cur = monthMap.get(month) || { leads: 0, conversions: 0, spend: 0, roi: 0 };
        cur.leads += m.impressions || 0;
        cur.conversions += m.conversions || 0;
        cur.spend += m.cost || 0;
        monthMap.set(month, cur);
      });
      const trends = Array.from(monthMap.entries()).map(([month, v]) => ({
        month,
        ...v,
        roi: v.spend > 0 ? Math.round((v.conversions / v.spend) * 10000) : 0,
      }));

      const topCampaigns = campaigns.slice(0, 5).map((campaign) => ({
        ...campaign,
        leads: dbMetrics.filter(m => m.campaign_id === campaign.id).reduce((s, m) => s + (m.impressions || 0), 0),
        conversions: dbMetrics.filter(m => m.campaign_id === campaign.id).reduce((s, m) => s + (m.conversions || 0), 0),
        roi: 0,
        cpl: 0
      }));

      setMetrics(calculatedMetrics);
      setChannelData(channelPerf.length > 0 ? channelPerf : []);
      setCampaignTrends(trends.length > 0 ? trends : []);
      setTopCampaigns(topCampaigns);
    }
  }, [campaigns, performance]);

  const renderMetricCard = (
    title: string,
    value: string | number,
    icon: React.ReactNode,
    color: string,
    change?: number,
    description?: string
  ) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {change !== undefined && (
              <div className={`flex items-center mt-2 text-sm ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {change >= 0 ? <ArrowUpRight className="h-4 w-4 mr-1" /> : <ArrowDownRight className="h-4 w-4 mr-1" />}
                {Math.abs(change)}%
              </div>
            )}
            {description && (
              <p className="text-xs text-muted-foreground mt-1">{description}</p>
            )}
          </div>
          <div className={`p-3 rounded-full ${color}`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading || !metrics) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex items-center gap-2">
          <Activity className="h-6 w-6 animate-spin" />
          <span>Loading marketing analytics...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Marketing Analytics</h2>
          <p className="text-muted-foreground">Comprehensive campaign performance and insights</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {renderMetricCard(
          "Total Leads",
          metrics.totalLeads.toLocaleString(),
          <Users className="h-6 w-6 text-white" />,
          "bg-gradient-to-br from-blue-500 to-blue-600",
          22.1,
          "This month"
        )}
        {renderMetricCard(
          "Campaign ROI",
          `${metrics.avgROI}%`,
          <TrendingUp className="h-6 w-6 text-white" />,
          "bg-gradient-to-br from-green-500 to-green-600",
          8.5,
          "Average across campaigns"
        )}
        {renderMetricCard(
          "Cost Per Lead",
          `$${metrics.avgCostPerLead}`,
          <DollarSign className="h-6 w-6 text-white" />,
          "bg-gradient-to-br from-purple-500 to-purple-600",
          -12.3,
          "Blended average"
        )}
        {renderMetricCard(
          "Conversion Rate",
          `${metrics.conversionRate}%`,
          <Target className="h-6 w-6 text-white" />,
          "bg-gradient-to-br from-orange-500 to-orange-600",
          5.2,
          "Lead to customer"
        )}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Campaign Performance Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Campaign Performance Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={campaignTrends}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="leads" name="Leads" fill="hsl(var(--primary))" />
                  <Bar yAxisId="left" dataKey="conversions" name="Conversions" fill="hsl(var(--secondary))" />
                  <Line yAxisId="right" type="monotone" dataKey="roi" name="ROI %" stroke="hsl(var(--accent))" strokeWidth={3} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Channel Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Channel Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={channelData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="channel" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="leads" name="Leads" fill="hsl(var(--primary))" />
                  <Bar dataKey="conversions" name="Conversions" fill="hsl(var(--secondary))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Channel Details & Top Campaigns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Channel ROI Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Channel ROI Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {channelData.map((channel, index) => (
                <div key={channel.channel} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded-full`} style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                    <div>
                      <h4 className="font-medium">{channel.channel}</h4>
                      <p className="text-sm text-muted-foreground">{channel.leads} leads • ${channel.cpl} CPL</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">{channel.roi}%</p>
                    <p className="text-sm text-muted-foreground">ROI</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Performing Campaigns */}
        <Card>
          <CardHeader>
            <CardTitle>Top Performing Campaigns</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topCampaigns.map((campaign, index) => (
                <div key={campaign.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium truncate">{campaign.name}</h4>
                      <Badge variant={campaign.status === 'active' ? 'default' : 'secondary'}>
                        {campaign.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {campaign.leads} leads • {campaign.conversions} conversions
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{campaign.roi}%</p>
                    <p className="text-sm text-muted-foreground">ROI</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Budget Utilization */}
      <Card>
        <CardHeader>
          <CardTitle>Budget Utilization</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">Total Budget</p>
              <p className="text-3xl font-bold">${(metrics.totalBudget / 1000).toFixed(0)}K</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">Amount Spent</p>
              <p className="text-3xl font-bold text-primary">${(metrics.totalSpent / 1000).toFixed(0)}K</p>
              <div className="mt-4">
                <Progress value={(metrics.totalSpent / metrics.totalBudget) * 100} className="h-3" />
                <p className="text-xs text-muted-foreground mt-1">
                  {((metrics.totalSpent / metrics.totalBudget) * 100).toFixed(1)}% utilized
                </p>
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">Remaining</p>
              <p className="text-3xl font-bold text-green-600">
                ${((metrics.totalBudget - metrics.totalSpent) / 1000).toFixed(0)}K
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EnhancedMarketingAnalytics;