import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Target,
  DollarSign,
  Eye,
  MousePointer,
  Zap,
  Mail,
  Share2,
  BarChart3,
  Calendar,
  Settings,
  Filter,
  Download,
  Plus,
  Search,
  Play,
  Pause,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  Globe,
  Megaphone
} from 'lucide-react';
import { useComprehensiveMarketing } from '@/hooks/marketing/useComprehensiveMarketing';
import { formatCurrency } from '@/utils/currency';
import { cn } from '@/lib/utils';

interface ComprehensiveMarketingDashboardProps {
  className?: string;
}

export const ComprehensiveMarketingDashboard: React.FC<ComprehensiveMarketingDashboardProps> = ({ 
  className 
}) => {
  const { 
    metrics,
    campaigns,
    leads,
    automations,
    isLoading,
    createCampaign,
    updateCampaign,
    createLead,
    updateLead,
    getActiveCampaigns,
    getNewLeads,
    getQualifiedLeads,
    getTopPerformingCampaigns
  } = useComprehensiveMarketing();

  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const activeCampaigns = getActiveCampaigns();
  const newLeads = getNewLeads();
  const qualifiedLeads = getQualifiedLeads();
  const topCampaigns = getTopPerformingCampaigns();

  // Calculate dashboard insights
  const leadConversionTrend = metrics.monthly_conversions > 0 
    ? ((metrics.monthly_conversions - (metrics.total_leads - metrics.monthly_leads)) / (metrics.total_leads - metrics.monthly_leads)) * 100
    : 0;

  const budgetEfficiency = metrics.total_spent > 0 
    ? (metrics.total_leads / metrics.total_spent) * 1000 // leads per $1000 spent
    : 0;

  if (isLoading) {
    return (
      <div className={cn("flex items-center justify-center h-96", className)}>
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Loading Marketing Dashboard</h3>
            <p className="text-muted-foreground">Analyzing your marketing performance...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-8", className)}>
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Marketing Command Center</h1>
          <p className="text-muted-foreground">
            Comprehensive marketing operations and performance analytics
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            New Campaign
          </Button>
        </div>
      </div>

      {/* Performance Alerts */}
      {metrics.budget_utilization > 90 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Budget Alert</AlertTitle>
          <AlertDescription>
            Marketing budget is {metrics.budget_utilization.toFixed(1)}% utilized. Consider budget reallocation.
          </AlertDescription>
        </Alert>
      )}

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {metrics.total_leads.toLocaleString()}
            </div>
            <div className="flex items-center space-x-2 text-xs">
              {leadConversionTrend >= 0 ? (
                <ArrowUpRight className="h-3 w-3 text-emerald-500" />
              ) : (
                <ArrowDownRight className="h-3 w-3 text-red-500" />
              )}
              <span className={cn(
                "font-medium",
                leadConversionTrend >= 0 ? "text-emerald-600" : "text-red-600"
              )}>
                {Math.abs(leadConversionTrend).toFixed(1)}%
              </span>
              <span className="text-muted-foreground">this month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics.conversion_rate.toFixed(1)}%
            </div>
            <div className="text-xs text-muted-foreground">
              {metrics.qualified_leads} qualified leads
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Marketing ROI</CardTitle>
            {metrics.total_roi >= 0 ? (
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500" />
            )}
          </CardHeader>
          <CardContent>
            <div className={cn(
              "text-2xl font-bold",
              metrics.total_roi >= 0 ? "text-emerald-600" : "text-red-600"
            )}>
              {metrics.total_roi.toFixed(1)}%
            </div>
            <div className="text-xs text-muted-foreground">
              Cost per lead: {formatCurrency(metrics.average_cost_per_lead)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Utilization</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics.budget_utilization.toFixed(0)}%
            </div>
            <Progress 
              value={metrics.budget_utilization} 
              className="mt-2"
              aria-label="Budget utilization"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {formatCurrency(metrics.total_spent)} of {formatCurrency(metrics.total_budget)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="campaigns">
            Campaigns
            {campaigns.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {campaigns.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="leads">
            Leads
            {newLeads.length > 0 && (
              <Badge variant="destructive" className="ml-2">
                {newLeads.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="automation">
            Automation
            {automations.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {automations.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="social">Social Media</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Campaign Performance Chart */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Campaign Performance Trends</CardTitle>
                <CardDescription>Impressions, clicks, and conversions over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center border-2 border-dashed border-muted-foreground/25 rounded-lg">
                  <div className="text-center space-y-2">
                    <BarChart3 className="h-8 w-8 mx-auto text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Advanced charts will be implemented here
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Top Performing Campaigns */}
            <Card>
              <CardHeader>
                <CardTitle>Top Campaigns</CardTitle>
                <CardDescription>Best performing campaigns by ROI</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {topCampaigns.map((campaign, index) => (
                  <div key={campaign.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={cn(
                        "h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold",
                        index === 0 ? "bg-yellow-100 text-yellow-800" :
                        index === 1 ? "bg-gray-100 text-gray-700" :
                        index === 2 ? "bg-orange-100 text-orange-700" :
                        "bg-blue-100 text-blue-700"
                      )}>
                        #{index + 1}
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {campaign.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {campaign.campaign_type}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-emerald-600">
                        {campaign.metrics?.roi?.toFixed(1) || 0}%
                      </p>
                      <p className="text-xs text-muted-foreground">
                        ROI
                      </p>
                    </div>
                  </div>
                ))}
                {topCampaigns.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No campaigns available</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Lead Sources & Channel Performance */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Lead Sources</CardTitle>
                <CardDescription>Where your leads are coming from</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(metrics.lead_sources).map(([source, count]) => (
                    <div key={source} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-4 w-4 rounded-full bg-primary"></div>
                        <span className="text-sm font-medium capitalize">{source}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold">{count}</span>
                        <span className="text-xs text-muted-foreground ml-1">leads</span>
                      </div>
                    </div>
                  ))}
                  {Object.keys(metrics.lead_sources).length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No lead sources tracked yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Channel Performance</CardTitle>
                <CardDescription>Performance by marketing channel</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { channel: 'Email Marketing', conversions: 45, cost: 1200, color: 'bg-blue-500' },
                    { channel: 'Social Media', conversions: 32, cost: 800, color: 'bg-purple-500' },
                    { channel: 'Paid Ads', conversions: 28, cost: 2100, color: 'bg-green-500' },
                    { channel: 'Content Marketing', conversions: 22, cost: 600, color: 'bg-orange-500' }
                  ].map((channel) => (
                    <div key={channel.channel} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={cn("h-4 w-4 rounded-full", channel.color)}></div>
                        <span className="text-sm font-medium">{channel.channel}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold">{channel.conversions}</span>
                        <span className="text-xs text-muted-foreground ml-1">
                          ({formatCurrency(channel.cost / channel.conversions)}/conv)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Campaign Management</CardTitle>
                <CardDescription>Create, monitor, and optimize marketing campaigns</CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
                <Button variant="outline" size="sm">
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {campaigns.map((campaign) => (
                  <div key={campaign.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center",
                        campaign.status === 'active' ? "bg-green-100 text-green-600" :
                        campaign.status === 'paused' ? "bg-yellow-100 text-yellow-600" :
                        campaign.status === 'completed' ? "bg-blue-100 text-blue-600" :
                        "bg-gray-100 text-gray-600"
                      )}>
                        {campaign.status === 'active' ? <Play className="h-5 w-5" /> :
                         campaign.status === 'paused' ? <Pause className="h-5 w-5" /> :
                         campaign.status === 'completed' ? <CheckCircle className="h-5 w-5" /> :
                         <Settings className="h-5 w-5" />}
                      </div>
                      <div>
                        <h4 className="font-medium">{campaign.name}</h4>
                        <p className="text-sm text-muted-foreground">{campaign.description}</p>
                        <div className="flex items-center space-x-4 mt-1">
                          <Badge 
                            variant={
                              campaign.status === 'active' ? 'default' :
                              campaign.status === 'completed' ? 'secondary' : 'outline'
                            }
                            className="text-xs"
                          >
                            {campaign.status}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {campaign.campaign_type}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Budget: {formatCurrency(campaign.budget)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="flex items-center space-x-4 text-sm">
                        <div className="text-center">
                          <div className="font-bold">{campaign.metrics?.impressions?.toLocaleString() || 0}</div>
                          <div className="text-xs text-muted-foreground">Impressions</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold">{campaign.metrics?.clicks?.toLocaleString() || 0}</div>
                          <div className="text-xs text-muted-foreground">Clicks</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold">{campaign.metrics?.conversions || 0}</div>
                          <div className="text-xs text-muted-foreground">Conversions</div>
                        </div>
                        <div className="text-center">
                          <div className={cn(
                            "font-bold",
                            (campaign.metrics?.roi || 0) >= 0 ? "text-emerald-600" : "text-red-600"
                          )}>
                            {(campaign.metrics?.roi || 0).toFixed(1)}%
                          </div>
                          <div className="text-xs text-muted-foreground">ROI</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {campaigns.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    <Megaphone className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-medium mb-2">No campaigns found</h3>
                    <p>Create your first marketing campaign to get started</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leads" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Lead Management</CardTitle>
              <CardDescription>Track and nurture your marketing leads</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {leads.map((lead) => (
                  <div key={lead.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center",
                        lead.status === 'converted' ? "bg-green-100 text-green-600" :
                        lead.status === 'qualified' ? "bg-blue-100 text-blue-600" :
                        lead.status === 'new' ? "bg-yellow-100 text-yellow-600" :
                        "bg-red-100 text-red-600"
                      )}>
                        <Users className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-medium">{lead.contact_info.name}</h4>
                        <p className="text-sm text-muted-foreground">{lead.contact_info.email}</p>
                        <div className="flex items-center space-x-4 mt-1">
                          <Badge 
                            variant={
                              lead.status === 'converted' ? 'default' :
                              lead.status === 'qualified' ? 'secondary' : 'outline'
                            }
                            className="text-xs"
                          >
                            {lead.status}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            Source: {lead.source}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Company: {lead.contact_info.company || 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">
                        {lead.score}/100
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Lead Score
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(lead.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
                {leads.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-medium mb-2">No leads found</h3>
                    <p>Leads will appear here as they come through your campaigns</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="automation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Marketing Automation</CardTitle>
              <CardDescription>Automated workflows and nurture sequences</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {automations.map((automation) => (
                  <Card key={automation.id} className="relative">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">{automation.name}</CardTitle>
                        <Badge variant={automation.status === 'active' ? 'default' : 'secondary'}>
                          {automation.status}
                        </Badge>
                      </div>
                      <CardDescription>{automation.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span>Trigger</span>
                          <span className="font-medium capitalize">
                            {automation.trigger_type.replace('_', ' ')}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Executions</span>
                          <span className="font-medium">
                            {automation.execution_count.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Success Rate</span>
                          <span className="font-medium">
                            {automation.success_rate.toFixed(1)}%
                          </span>
                        </div>
                        <Progress 
                          value={automation.success_rate} 
                          className="h-2"
                        />
                        <div className="text-xs text-muted-foreground">
                          {automation.workflow_steps.length} steps configured
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {automations.length === 0 && (
                  <div className="col-span-full text-center py-12 text-muted-foreground">
                    <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-medium mb-2">No automations configured</h3>
                    <p>Create automation workflows to nurture leads automatically</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Attribution Analysis</CardTitle>
                <CardDescription>Multi-touch attribution and conversion paths</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center border-2 border-dashed border-muted-foreground/25 rounded-lg">
                  <div className="text-center space-y-2">
                    <BarChart3 className="h-8 w-8 mx-auto text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Attribution models will be implemented here
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Funnel Analysis</CardTitle>
                <CardDescription>Conversion funnel and drop-off points</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center border-2 border-dashed border-muted-foreground/25 rounded-lg">
                  <div className="text-center space-y-2">
                    <Target className="h-8 w-8 mx-auto text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Funnel visualization will be implemented here
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="social" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Social Media Management</CardTitle>
              <CardDescription>Manage and schedule social media content</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { platform: 'LinkedIn', followers: '2.4K', engagement: '4.2%', color: 'bg-blue-600' },
                  { platform: 'Twitter', followers: '1.8K', engagement: '3.1%', color: 'bg-sky-500' },
                  { platform: 'Facebook', followers: '3.2K', engagement: '2.8%', color: 'bg-blue-800' },
                  { platform: 'Instagram', followers: '1.5K', engagement: '5.7%', color: 'bg-pink-600' }
                ].map((platform) => (
                  <Card key={platform.platform} className="relative">
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className={cn("h-8 w-8 rounded flex items-center justify-center", platform.color)}>
                          <Share2 className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <h4 className="font-medium">{platform.platform}</h4>
                          <p className="text-sm text-muted-foreground">{platform.followers} followers</p>
                        </div>
                      </div>
                      <div className="mt-3">
                        <div className="text-lg font-bold">{platform.engagement}</div>
                        <div className="text-xs text-muted-foreground">Engagement rate</div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};