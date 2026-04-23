import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { useMarketingManager } from '@/hooks/useMarketingManager';
import { useReferralSystem } from '@/hooks/useReferralSystem';
import { useCustomerAcquisition } from '@/hooks/useCustomerAcquisition';
import { 
  TrendingUp, 
  Users, 
  Target, 
  DollarSign, 
  Share2, 
  Award,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Cell,
  LineChart,
  Line
} from 'recharts';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))'];

export const MarketingDashboard = () => {
  const { campaigns, performance, loading: marketingLoading } = useMarketingManager();
  const { stats: referralStats, loading: referralLoading } = useReferralSystem();
  const { getFunnelAnalytics, getCostAnalytics, getChannelPerformance, loading: acquisitionLoading } = useCustomerAcquisition();
  
  const [funnelData, setFunnelData] = useState<any>(null);
  const [costData, setCostData] = useState<any>(null);
  const [channelData, setChannelData] = useState<any>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [funnel, costs, channels] = await Promise.all([
          getFunnelAnalytics(),
          getCostAnalytics(),
          getChannelPerformance()
        ]);
        setFunnelData(funnel);
        setCostData(costs);
        setChannelData(channels);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      }
    };

    fetchAnalytics();
  }, []);

  const isLoading = marketingLoading || referralLoading || acquisitionLoading;

  const funnelChartData = funnelData ? [
    { name: 'Visitors', value: funnelData.funnel.visitors, percentage: 100 },
    { name: 'Leads', value: funnelData.funnel.leads, percentage: funnelData.conversion_rates.visitor_to_lead },
    { name: 'Signups', value: funnelData.funnel.signups, percentage: funnelData.conversion_rates.lead_to_signup },
    { name: 'Conversions', value: funnelData.funnel.conversions, percentage: funnelData.conversion_rates.signup_to_conversion }
  ] : [];

  const channelChartData = channelData ? Object.entries(channelData).map(([channel, data]: [string, any]) => ({
    channel,
    spend: data.total_spend,
    leads: data.total_leads,
    conversions: data.total_conversions,
    roi: data.roi
  })) : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Marketing Dashboard</h1>
          <p className="text-muted-foreground">Go-to-market performance and customer acquisition analytics</p>
        </div>
        <Button>
          <BarChart3 className="mr-2 h-4 w-4" />
          Generate Report
        </Button>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${performance?.total_budget?.toLocaleString() || '0'}
            </div>
            <p className="text-xs text-muted-foreground">
              ${performance?.total_spent?.toLocaleString() || '0'} spent ({performance?.budget_utilization?.toFixed(1) || '0'}%)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{performance?.total_leads || 0}</div>
            <p className="text-xs text-muted-foreground">
              {performance?.total_conversions || 0} converted
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{performance?.active_campaigns || 0}</div>
            <p className="text-xs text-muted-foreground">
              {campaigns.length} total campaigns
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average ROI</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{performance?.average_roi?.toFixed(1) || '0'}%</div>
            <p className="text-xs text-muted-foreground">
              Return on investment
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="funnel">Conversion Funnel</TabsTrigger>
          <TabsTrigger value="channels">Channel Performance</TabsTrigger>
          <TabsTrigger value="referrals">Referral Program</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Campaign Performance</CardTitle>
                <CardDescription>Budget utilization across campaigns</CardDescription>
              </CardHeader>
              <CardContent>
                {campaigns.slice(0, 5).map((campaign) => (
                  <div key={campaign.id} className="flex items-center justify-between py-2">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{campaign.name}</p>
                      <Badge variant="secondary">{campaign.type}</Badge>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        ${campaign.spent || 0} / ${campaign.budget || 0}
                      </p>
                      <Progress 
                        value={campaign.budget ? ((campaign.spent || 0) / campaign.budget) * 100 : 0} 
                        className="w-20 h-2"
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cost Analytics</CardTitle>
                <CardDescription>Customer acquisition costs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Cost per Lead</span>
                  <span className="font-medium">${costData?.costs?.cost_per_lead?.toFixed(2) || '0'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Cost per Acquisition</span>
                  <span className="font-medium">${costData?.costs?.cost_per_acquisition?.toFixed(2) || '0'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">ROAS</span>
                  <span className="font-medium">{costData?.returns?.roas?.toFixed(2) || '0'}x</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">ROI</span>
                  <span className="font-medium text-primary">
                    {costData?.returns?.roi_percentage?.toFixed(1) || '0'}%
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Campaigns</CardTitle>
              <CardDescription>Manage your marketing campaigns</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {campaigns.map((campaign) => (
                  <div key={campaign.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <h3 className="font-medium">{campaign.name}</h3>
                      <div className="flex gap-2">
                        <Badge variant="outline">{campaign.type}</Badge>
                        <Badge variant={campaign.status === 'active' ? 'default' : 'secondary'}>
                          {campaign.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <p className="text-sm text-muted-foreground">
                        Budget: ${campaign.budget?.toLocaleString() || '0'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Spent: ${campaign.spent?.toLocaleString() || '0'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funnel" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Conversion Funnel</CardTitle>
              <CardDescription>Customer journey and conversion rates</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={funnelChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-4 gap-4 mt-4">
                {funnelChartData.map((item, index) => (
                  <div key={item.name} className="text-center">
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-2xl font-bold">{item.value.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">{item.percentage.toFixed(1)}%</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="channels" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Channel Performance</CardTitle>
              <CardDescription>Compare performance across marketing channels</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={channelChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="channel" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="roi" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="referrals" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
                <Share2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{referralStats?.total_referrals || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {referralStats?.conversion_rate?.toFixed(1) || '0'}% conversion rate
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed Referrals</CardTitle>
                <Award className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{referralStats?.completed_referrals || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {referralStats?.pending_referrals || 0} pending
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${referralStats?.total_earnings?.toFixed(2) || '0.00'}
                </div>
                <p className="text-xs text-muted-foreground">
                  From referral rewards
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};