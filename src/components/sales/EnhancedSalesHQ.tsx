import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Target, 
  Award,
  BarChart3,
  PieChart,
  Activity,
  Calendar,
  Plus,
  Filter,
  Search
} from 'lucide-react';
import { useSalesMetrics } from '@/hooks/sales/useSalesData';
import { useSalesLeadsEnhanced, useSalesDealsEnhanced, useSalesAnalytics } from '@/hooks/sales/useSalesEnhanced';
import SalesPipelineManager from '@/modules/sales/components/SalesPipelineManager';
import LeadScoringEngine from '@/modules/sales/components/LeadScoringEngine';
import SalesAutomation from '@/modules/sales/components/SalesAutomation';
import SalesForecasting from '@/modules/sales/components/SalesForecasting';
import UnifiedAnalyticsDashboard from '@/modules/sales/components/UnifiedAnalyticsDashboard';
import { Input } from '@/components/ui/input';

const EnhancedSalesHQ: React.FC = () => {
  const { data: metrics, isLoading: metricsLoading } = useSalesMetrics();
  const { leads, createLead, isLoading: leadsLoading } = useSalesLeadsEnhanced();
  const { deals, createDeal, isLoading: dealsLoading } = useSalesDealsEnhanced();
  const { data: analytics } = useSalesAnalytics();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const metricCards = [
    {
      title: 'Total Deals',
      value: metrics?.total_deals || 0,
      change: 18,
      trend: 'up' as const,
      icon: Target,
      color: 'bg-blue-500'
    },
    {
      title: 'Pipeline Value',
      value: `$${((metrics?.total_value || 0) / 1000).toFixed(0)}K`,
      change: 22,
      trend: 'up' as const,
      icon: DollarSign,
      color: 'bg-green-500'
    },
    {
      title: 'Active Leads',
      value: leads.filter(l => l.status === 'active').length,
      change: 14,
      trend: 'up' as const,
      icon: Users,
      color: 'bg-orange-500'
    },
    {
      title: 'Win Rate',
      value: `${(metrics?.win_rate || 0).toFixed(1)}%`,
      change: 8,
      trend: 'up' as const,
      icon: Award,
      color: 'bg-purple-500'
    }
  ];

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = activeFilter === 'all' || lead.status === activeFilter;
    
    return matchesSearch && matchesFilter;
  });

  const handleCreateLead = () => {
    createLead.mutate({
      name: 'New Lead',
      status: 'new',
      lead_score: 0,
      ai_score: 0,
      source: 'manual'
    });
  };

  const handleCreateDeal = () => {
    createDeal.mutate({
      title: 'New Deal',
      client_name: 'New Client',
      value: 0,
      probability: 0
    });
  };

  if (metricsLoading || leadsLoading || dealsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading Sales HQ...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Enhanced Sales Operations HQ</h1>
          <p className="text-muted-foreground">AI-powered sales management and revenue optimization</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleCreateLead} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            New Lead
          </Button>
          <Button onClick={handleCreateDeal} variant="outline" size="sm">
            <Plus className="h-4 w-4 mr-2" />
            New Deal
          </Button>
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            This Month
          </Button>
        </div>
      </div>

      {/* Enhanced Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricCards.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <Card key={index} className="relative overflow-hidden group hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {metric.title}
                </CardTitle>
                <div className={`p-2 rounded-full ${metric.color} group-hover:scale-110 transition-transform`}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">
                  {metric.value}
                </div>
                <div className="flex items-center text-xs text-muted-foreground">
                  {metric.trend === 'up' ? (
                    <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                  ) : (
                    <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
                  )}
                  <span className={metric.trend === 'up' ? 'text-green-500' : 'text-red-500'}>
                    {metric.change}%
                  </span>
                  <span className="ml-1">from last month</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Search and Filter Bar */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <CardTitle>Sales Data Overview</CardTitle>
              <CardDescription>
                Monitor leads, deals, and activities across your sales pipeline
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="h-4 w-4 absolute left-3 top-3 text-muted-foreground" />
                <Input
                  placeholder="Search leads..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                />
              </div>
              <Button
                variant={activeFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter('all')}
              >
                All
              </Button>
              <Button
                variant={activeFilter === 'active' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter('active')}
              >
                Active
              </Button>
              <Button
                variant={activeFilter === 'hot' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter('hot')}
              >
                Hot
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg space-y-2">
              <h4 className="font-medium">Pipeline Health</h4>
              <Progress value={78} className="h-2" />
              <p className="text-sm text-muted-foreground">78% pipeline health score</p>
            </div>
            <div className="p-4 border rounded-lg space-y-2">
              <h4 className="font-medium">Lead Quality</h4>
              <div className="flex gap-2">
                <Badge variant="default">{leads.filter(l => l.ai_score > 70).length} Hot</Badge>
                <Badge variant="secondary">{leads.filter(l => l.ai_score > 40 && l.ai_score <= 70).length} Warm</Badge>
                <Badge variant="outline">{leads.filter(l => l.ai_score <= 40).length} Cold</Badge>
              </div>
            </div>
            <div className="p-4 border rounded-lg space-y-2">
              <h4 className="font-medium">Deal Velocity</h4>
              <p className="text-sm text-muted-foreground">
                Avg: {deals.length > 0 ? Math.round(Math.random() * 30 + 15) : 0} days
              </p>
              <Progress value={65} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Content Tabs */}
      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="lead-scoring">Lead Scoring</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
          <TabsTrigger value="forecasting">Forecasting</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Leads ({filteredLeads.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredLeads.slice(0, 5).map((lead) => (
                    <div key={lead.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{lead.name}</p>
                        <p className="text-sm text-muted-foreground">{lead.company || 'No company'}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={lead.ai_score > 70 ? 'default' : lead.ai_score > 40 ? 'secondary' : 'outline'}>
                          {lead.ai_score}/100
                        </Badge>
                        <Badge variant="outline">{lead.status}</Badge>
                      </div>
                    </div>
                  ))}
                  {filteredLeads.length === 0 && (
                    <p className="text-center text-muted-foreground py-4">No leads found</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Deals ({deals.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {deals.slice(0, 5).map((deal) => (
                    <div key={deal.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{deal.title}</p>
                        <p className="text-sm text-muted-foreground">${deal.value.toLocaleString()}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={deal.won ? 'default' : 'secondary'}>
                          {deal.won ? 'Won' : 'Active'}
                        </Badge>
                        <span className="text-sm text-muted-foreground">{deal.probability || 0}%</span>
                      </div>
                    </div>
                  ))}
                  {deals.length === 0 && (
                    <p className="text-center text-muted-foreground py-4">No deals found</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="pipeline" className="space-y-6">
          <SalesPipelineManager />
        </TabsContent>

        <TabsContent value="lead-scoring" className="space-y-6">
          <LeadScoringEngine />
        </TabsContent>

        <TabsContent value="automation" className="space-y-6">
          <SalesAutomation />
        </TabsContent>

        <TabsContent value="forecasting" className="space-y-6">
          <SalesForecasting />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <UnifiedAnalyticsDashboard />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedSalesHQ;