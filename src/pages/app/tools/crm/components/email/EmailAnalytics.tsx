import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Mail, Eye, MousePointer, Users,
  Calendar, Target, Activity, ArrowUp, ArrowDown, Minus,
  BarChart3, PieChart as PieChartIcon, Download, Filter, RefreshCw
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

interface CampaignMetrics {
  id: string;
  name: string;
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  bounced: number;
  unsubscribed: number;
  openRate: number;
  clickRate: number;
  deliveryRate: number;
  date: string;
  category: string;
}

interface TimeSeriesData {
  date: string;
  sent: number;
  opened: number;
  clicked: number;
  openRate: number;
  clickRate: number;
}

interface AudienceSegment {
  name: string;
  subscribers: number;
  openRate: number;
  clickRate: number;
  engagement: 'high' | 'medium' | 'low';
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0'];

const EmailAnalytics: React.FC = () => {
  const { activeWorkspaceId } = useTenantIsolation();
  const [dateRange, setDateRange] = useState('30');
  const [selectedMetric, setSelectedMetric] = useState('openRate');
  const [campaignFilter, setCampaignFilter] = useState('all');

  const { data: campaignMetrics = [] } = useQuery({
    queryKey: ['email-analytics-campaigns', activeWorkspaceId],
    queryFn: async () => {
      if (!activeWorkspaceId) return [];
      const { data, error } = await supabase
        .from('marketing_campaigns')
        .select('*')
        .eq('workspace_id', activeWorkspaceId)
        .eq('campaign_type', 'email')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []).map((c): CampaignMetrics => {
        const cd = (c.campaign_data || {}) as any;
        const sent = cd.sent || 0;
        const delivered = cd.delivered || sent;
        const opened = cd.opened || 0;
        const clicked = cd.clicked || 0;
        const bounced = cd.bounced || 0;
        return {
          id: c.id,
          name: c.name || 'Untitled',
          sent, delivered, opened, clicked, bounced,
          unsubscribed: cd.unsubscribed || 0,
          openRate: delivered > 0 ? (opened / delivered) * 100 : 0,
          clickRate: delivered > 0 ? (clicked / delivered) * 100 : 0,
          deliveryRate: sent > 0 ? (delivered / sent) * 100 : 0,
          date: c.start_date || c.created_at || '',
          category: c.campaign_type || 'email',
        };
      });
    },
    enabled: !!activeWorkspaceId,
  });

  const timeSeriesData: TimeSeriesData[] = [];
  const audienceSegments: AudienceSegment[] = [];

  // Calculate overall metrics
  const overallMetrics = useMemo(() => {
    const totals = campaignMetrics.reduce((acc, campaign) => ({
      sent: acc.sent + campaign.sent,
      delivered: acc.delivered + campaign.delivered,
      opened: acc.opened + campaign.opened,
      clicked: acc.clicked + campaign.clicked,
      bounced: acc.bounced + campaign.bounced,
      unsubscribed: acc.unsubscribed + campaign.unsubscribed
    }), { sent: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0, unsubscribed: 0 });

    return {
      ...totals,
      deliveryRate: totals.sent > 0 ? (totals.delivered / totals.sent) * 100 : 0,
      openRate: totals.delivered > 0 ? (totals.opened / totals.delivered) * 100 : 0,
      clickRate: totals.opened > 0 ? (totals.clicked / totals.opened) * 100 : 0,
      bounceRate: totals.sent > 0 ? (totals.bounced / totals.sent) * 100 : 0,
      unsubscribeRate: totals.sent > 0 ? (totals.unsubscribed / totals.sent) * 100 : 0
    };
  }, []);

  // Previous period comparison (mock data)
  const previousMetrics = {
    sent: 8234,
    openRate: 41.2,
    clickRate: 9.8,
    deliveryRate: 96.1
  };

  const getChangeIndicator = (current: number, previous: number) => {
    const change = ((current - previous) / previous) * 100;
    if (Math.abs(change) < 0.1) return { icon: Minus, color: 'text-muted-foreground', text: '0%' };
    if (change > 0) return { icon: ArrowUp, color: 'text-green-600', text: `+${change.toFixed(1)}%` };
    return { icon: ArrowDown, color: 'text-red-600', text: `${change.toFixed(1)}%` };
  };

  const categoryData = useMemo(() => {
    const categories = campaignMetrics.reduce((acc, campaign) => {
      if (!acc[campaign.category]) {
        acc[campaign.category] = { 
          name: campaign.category, 
          sent: 0, 
          opened: 0, 
          clicked: 0, 
          campaigns: 0 
        };
      }
      acc[campaign.category].sent += campaign.sent;
      acc[campaign.category].opened += campaign.opened;
      acc[campaign.category].clicked += campaign.clicked;
      acc[campaign.category].campaigns += 1;
      return acc;
    }, {} as Record<string, any>);

    return Object.values(categories).map((cat: any) => ({
      ...cat,
      openRate: cat.sent > 0 ? (cat.opened / cat.sent) * 100 : 0,
      clickRate: cat.opened > 0 ? (cat.clicked / cat.opened) * 100 : 0
    }));
  }, []);

  const getEngagementColor = (engagement: string) => {
    switch (engagement) {
      case 'high': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between">
        <div className="flex items-center gap-4">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-40">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={campaignFilter} onValueChange={setCampaignFilter}>
            <SelectTrigger className="w-48">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Campaigns</SelectItem>
              <SelectItem value="product">Product Launches</SelectItem>
              <SelectItem value="newsletter">Newsletters</SelectItem>
              <SelectItem value="promotion">Promotions</SelectItem>
              <SelectItem value="survey">Surveys</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Sent</p>
                <p className="text-2xl font-bold">{overallMetrics.sent.toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-1">
                  {(() => {
                    const change = getChangeIndicator(overallMetrics.sent, previousMetrics.sent);
                    const ChangeIcon = change.icon;
                    return (
                      <>
                        <ChangeIcon className={`h-3 w-3 ${change.color}`} />
                        <span className={`text-xs ${change.color}`}>{change.text}</span>
                      </>
                    );
                  })()}
                </div>
              </div>
              <Mail className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Open Rate</p>
                <p className="text-2xl font-bold">{overallMetrics.openRate.toFixed(1)}%</p>
                <div className="flex items-center gap-1 mt-1">
                  {(() => {
                    const change = getChangeIndicator(overallMetrics.openRate, previousMetrics.openRate);
                    const ChangeIcon = change.icon;
                    return (
                      <>
                        <ChangeIcon className={`h-3 w-3 ${change.color}`} />
                        <span className={`text-xs ${change.color}`}>{change.text}</span>
                      </>
                    );
                  })()}
                </div>
              </div>
              <Eye className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Click Rate</p>
                <p className="text-2xl font-bold">{overallMetrics.clickRate.toFixed(1)}%</p>
                <div className="flex items-center gap-1 mt-1">
                  {(() => {
                    const change = getChangeIndicator(overallMetrics.clickRate, previousMetrics.clickRate);
                    const ChangeIcon = change.icon;
                    return (
                      <>
                        <ChangeIcon className={`h-3 w-3 ${change.color}`} />
                        <span className={`text-xs ${change.color}`}>{change.text}</span>
                      </>
                    );
                  })()}
                </div>
              </div>
              <MousePointer className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Delivery Rate</p>
                <p className="text-2xl font-bold">{overallMetrics.deliveryRate.toFixed(1)}%</p>
                <div className="flex items-center gap-1 mt-1">
                  {(() => {
                    const change = getChangeIndicator(overallMetrics.deliveryRate, previousMetrics.deliveryRate);
                    const ChangeIcon = change.icon;
                    return (
                      <>
                        <ChangeIcon className={`h-3 w-3 ${change.color}`} />
                        <span className={`text-xs ${change.color}`}>{change.text}</span>
                      </>
                    );
                  })()}
                </div>
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Performance Trends */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Performance Trends</CardTitle>
              <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="openRate">Open Rate</SelectItem>
                  <SelectItem value="clickRate">Click Rate</SelectItem>
                  <SelectItem value="sent">Emails Sent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                />
                <YAxis />
                <Tooltip 
                  labelFormatter={(value) => new Date(value).toLocaleDateString()}
                  formatter={(value: any, name: string) => [
                    selectedMetric.includes('Rate') ? `${value}%` : value.toLocaleString(),
                    name === 'openRate' ? 'Open Rate' : name === 'clickRate' ? 'Click Rate' : 'Sent'
                  ]}
                />
                <Area 
                  type="monotone" 
                  dataKey={selectedMetric} 
                  stroke="#8884d8" 
                  fill="#8884d8" 
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Campaign Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Campaign Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={campaignMetrics.slice(0, 5)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 12 }}
                  interval={0}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip 
                  formatter={(value: any, name: string) => [
                    `${value}%`,
                    name === 'openRate' ? 'Open Rate' : 'Click Rate'
                  ]}
                />
                <Bar dataKey="openRate" fill="#8884d8" name="Open Rate" />
                <Bar dataKey="clickRate" fill="#82ca9d" name="Click Rate" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Category Analysis & Audience Segments */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Category Analysis */}
        <Card>
          <CardHeader>
            <CardTitle>Performance by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {categoryData.map((category, index) => (
                <div key={category.name} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <div>
                      <p className="font-medium capitalize">{category.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {category.campaigns} campaigns • {category.sent.toLocaleString()} sent
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{category.openRate.toFixed(1)}%</p>
                    <p className="text-sm text-muted-foreground">
                      {category.clickRate.toFixed(1)}% CTR
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Audience Segments */}
        <Card>
          <CardHeader>
            <CardTitle>Audience Engagement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {audienceSegments.map((segment, index) => (
                <div key={segment.name} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{segment.name}</h4>
                      <Badge 
                        variant="secondary" 
                        className={`text-xs px-2 py-1 ${getEngagementColor(segment.engagement)}`}
                      >
                        {segment.engagement}
                      </Badge>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {segment.subscribers.toLocaleString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Open Rate: </span>
                      <span className="font-semibold">{segment.openRate}%</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Click Rate: </span>
                      <span className="font-semibold">{segment.clickRate}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Campaign Table */}
      <Card>
        <CardHeader>
          <CardTitle>Campaign Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-medium">Campaign</th>
                  <th className="text-right p-3 font-medium">Sent</th>
                  <th className="text-right p-3 font-medium">Delivered</th>
                  <th className="text-right p-3 font-medium">Opened</th>
                  <th className="text-right p-3 font-medium">Clicked</th>
                  <th className="text-right p-3 font-medium">Open Rate</th>
                  <th className="text-right p-3 font-medium">Click Rate</th>
                  <th className="text-right p-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {campaignMetrics.map((campaign) => (
                  <tr key={campaign.id} className="border-b hover:bg-accent/50">
                    <td className="p-3">
                      <div>
                        <p className="font-medium">{campaign.name}</p>
                        <Badge variant="outline" className="text-xs mt-1">
                          {campaign.category}
                        </Badge>
                      </div>
                    </td>
                    <td className="text-right p-3">{campaign.sent.toLocaleString()}</td>
                    <td className="text-right p-3">{campaign.delivered.toLocaleString()}</td>
                    <td className="text-right p-3">{campaign.opened.toLocaleString()}</td>
                    <td className="text-right p-3">{campaign.clicked.toLocaleString()}</td>
                    <td className="text-right p-3">
                      <span className={`font-semibold ${
                        campaign.openRate >= 40 ? 'text-green-600' : 
                        campaign.openRate >= 25 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {campaign.openRate}%
                      </span>
                    </td>
                    <td className="text-right p-3">
                      <span className={`font-semibold ${
                        campaign.clickRate >= 10 ? 'text-green-600' : 
                        campaign.clickRate >= 5 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {campaign.clickRate}%
                      </span>
                    </td>
                    <td className="text-right p-3 text-sm text-muted-foreground">
                      {new Date(campaign.date).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailAnalytics;