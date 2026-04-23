import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  Target,
  Trophy,
  Phone,
  Mail,
  Calendar,
  Clock,
  Zap,
  Plus,
  Activity
} from 'lucide-react';
import { useComprehensiveSales } from '@/hooks/sales/useComprehensiveSales';
import { formatCurrency } from '@/utils/currency';

export const ComprehensiveSalesDashboard: React.FC = () => {
  const { 
    metrics,
    leads, 
    deals, 
    activities,
    isLoading,
    getLeadsByStatus,
    getLeadsByTemperature,
    getDealsByStage,
    getActiveDealValue,
    getWonDealValue,
    getConversionRate,
    getUpcomingActivities
  } = useComprehensiveSales();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading sales data...</p>
        </div>
      </div>
    );
  }

  const hotLeads = getLeadsByTemperature('hot');
  const qualifiedLeads = getLeadsByStatus('qualified');
  const upcomingActivities = getUpcomingActivities();
  const conversionRate = getConversionRate();

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.total_leads}</div>
            <p className="text-xs text-muted-foreground">
              {hotLeads.length} hot leads
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pipeline Value</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.active_pipeline)}</div>
            <p className="text-xs text-muted-foreground">
              {deals.filter(d => d.status === 'active').length} active deals
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue Won</CardTitle>
            <Trophy className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(metrics.total_value)}</div>
            <p className="text-xs text-muted-foreground">
              {metrics.win_rate}% win rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{conversionRate.toFixed(1)}%</div>
            <Progress value={conversionRate} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="leads">Leads</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="actions">Quick Actions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Lead Temperature Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Lead Temperature</CardTitle>
                <CardDescription>Lead distribution by temperature</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {['hot', 'warm', 'cold'].map((temp) => {
                  const tempLeads = getLeadsByTemperature(temp);
                  const percentage = leads.length > 0 ? (tempLeads.length / leads.length) * 100 : 0;
                  
                  return (
                    <div key={temp} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {temp === 'hot' && <Zap className="h-4 w-4 text-red-500" />}
                        {temp === 'warm' && <Zap className="h-4 w-4 text-orange-500" />}
                        {temp === 'cold' && <Zap className="h-4 w-4 text-blue-500" />}
                        <Badge 
                          variant={temp === 'hot' ? 'destructive' : temp === 'warm' ? 'secondary' : 'outline'}
                          className="text-xs"
                        >
                          {temp.toUpperCase()}
                        </Badge>
                        <span className="text-sm">{tempLeads.length} leads</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress value={percentage} className="w-20" />
                        <span className="text-xs text-muted-foreground min-w-[3rem]">{percentage.toFixed(0)}%</span>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Sales Stages */}
            <Card>
              <CardHeader>
                <CardTitle>Sales Pipeline Stages</CardTitle>
                <CardDescription>Deals by sales stage</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {['prospecting', 'qualification', 'proposal', 'negotiation', 'closing'].map((stage) => {
                  const stageDeals = getDealsByStage(stage);
                  const value = stageDeals.reduce((sum, deal) => sum + deal.deal_value, 0);
                  
                  return (
                    <div key={stage} className="flex items-center justify-between">
                      <div>
                        <span className="font-medium">{stage.toUpperCase()}</span>
                        <p className="text-sm text-muted-foreground">{stageDeals.length} deals</p>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-medium">{formatCurrency(value)}</div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="leads">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Leads */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Leads</CardTitle>
                <CardDescription>Latest lead acquisitions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {leads.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No leads found
                    </div>
                  ) : (
                    leads.slice(0, 8).map((lead) => (
                      <div key={lead.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">{lead.name}</span>
                            <Badge 
                              variant={
                                lead.temperature === 'hot' ? 'destructive' : 
                                lead.temperature === 'warm' ? 'secondary' : 'outline'
                              }
                              className="text-xs"
                            >
                              {lead.temperature}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {lead.company} • {lead.email}
                          </p>
                          <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                            <span>{lead.status}</span>
                            {lead.lead_source && <span>Source: {lead.lead_source}</span>}
                          </div>
                        </div>
                        {lead.lead_value && (
                          <div className="text-right">
                            <div className="font-mono text-sm">{formatCurrency(lead.lead_value)}</div>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Lead Status Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Lead Status Summary</CardTitle>
                <CardDescription>Lead breakdown by status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {['new', 'contacted', 'qualified', 'converted', 'lost'].map((status) => {
                  const statusLeads = getLeadsByStatus(status);
                  
                  return (
                    <div key={status} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={
                            status === 'converted' ? 'default' : 
                            status === 'lost' ? 'destructive' : 'secondary'
                          }
                        >
                          {status.toUpperCase()}
                        </Badge>
                        <span className="text-sm">{statusLeads.length} leads</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          {leads.length > 0 ? ((statusLeads.length / leads.length) * 100).toFixed(1) : 0}%
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="pipeline">
          <Card>
            <CardHeader>
              <CardTitle>Sales Pipeline</CardTitle>
              <CardDescription>Active deals in your sales pipeline</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {deals.filter(deal => deal.status === 'active').length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No active deals in the pipeline
                  </div>
                ) : (
                  deals.filter(deal => deal.status === 'active').slice(0, 10).map((deal) => (
                    <div key={deal.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium">{deal.deal_name}</span>
                          <Badge variant="secondary">
                            {deal.stage}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {deal.client_name}
                        </p>
                        <div className="flex items-center gap-6">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">Probability:</span>
                            <div className="flex items-center gap-2">
                              <Progress value={deal.probability} className="w-16 h-2" />
                              <span className="text-xs font-medium">{deal.probability}%</span>
                            </div>
                          </div>
                          {deal.expected_close_date && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              Expected: {new Date(deal.expected_close_date).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-medium">
                          {formatCurrency(deal.deal_value, deal.currency)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Expected: {formatCurrency(deal.deal_value * (deal.probability / 100), deal.currency)}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activities">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Upcoming Activities */}
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Activities</CardTitle>
                <CardDescription>Scheduled sales activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {upcomingActivities.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No upcoming activities scheduled
                    </div>
                  ) : (
                    upcomingActivities.map((activity) => (
                      <div key={activity.id} className="flex items-start gap-3 p-3 border rounded-lg">
                        <div className="mt-1">
                          {activity.activity_type === 'call' && <Phone className="h-4 w-4 text-blue-600" />}
                          {activity.activity_type === 'email' && <Mail className="h-4 w-4 text-green-600" />}
                          {activity.activity_type === 'meeting' && <Calendar className="h-4 w-4 text-purple-600" />}
                          {activity.activity_type === 'demo' && <Activity className="h-4 w-4 text-orange-600" />}
                          {activity.activity_type === 'follow_up' && <Clock className="h-4 w-4 text-gray-600" />}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">{activity.subject}</span>
                            <Badge variant="outline" className="text-xs">
                              {activity.activity_type}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {activity.description}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            {activity.scheduled_at && (
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(activity.scheduled_at).toLocaleDateString()}
                              </span>
                            )}
                            {activity.duration_minutes && (
                              <span>{activity.duration_minutes} minutes</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activities */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activities</CardTitle>
                <CardDescription>Latest sales interactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activities.filter(a => a.completed_at).slice(0, 8).map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3 p-3 border rounded-lg">
                      <div className="mt-1">
                        {activity.activity_type === 'call' && <Phone className="h-4 w-4 text-blue-600" />}
                        {activity.activity_type === 'email' && <Mail className="h-4 w-4 text-green-600" />}
                        {activity.activity_type === 'meeting' && <Calendar className="h-4 w-4 text-purple-600" />}
                        {activity.activity_type === 'demo' && <Activity className="h-4 w-4 text-orange-600" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium">{activity.subject}</span>
                          <Badge variant="outline" className="text-xs">
                            {activity.activity_type}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">
                          {activity.outcome || activity.description}
                        </p>
                        <div className="text-xs text-muted-foreground">
                          {activity.completed_at && new Date(activity.completed_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="actions">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Add Lead
                </CardTitle>
                <CardDescription>
                  Create a new sales lead
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Create Deal
                </CardTitle>
                <CardDescription>
                  Start tracking a new opportunity
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Log Activity
                </CardTitle>
                <CardDescription>
                  Record a sales interaction
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};