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
  Phone,
  Mail,
  Calendar,
  Target,
  Trophy,
  Clock,
  Plus,
  Brain,
  BarChart3,
  Lightbulb
} from 'lucide-react';
import { useComprehensiveCRM } from '@/hooks/crm/useComprehensiveCRM';
import { formatCurrency } from '@/utils/currency';
import { AddContactDialog } from '@/components/crm/forms/AddContactDialog';
import { AddDealDialog } from '@/components/crm/forms/AddDealDialog';
import AIInsights from './AIInsights';
import SmartRecommendations from './SmartRecommendations';
import PredictiveAnalytics from './PredictiveAnalytics';

export const ComprehensiveCRMDashboard: React.FC = () => {
  const { 
    contacts, 
    deals, 
    activities,
    isLoading,
    getContactsByStatus,
    getDealsByStage,
    getActiveDealValue,
    getWonDealValue,
    getConversionRate
  } = useComprehensiveCRM();
  
  const [addContactOpen, setAddContactOpen] = React.useState(false);
  const [activeView, setActiveView] = React.useState<'overview' | 'unified' | 'whatsapp'>('overview');
  const [addDealOpen, setAddDealOpen] = React.useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading CRM data...</p>
        </div>
      </div>
    );
  }

  const activeDeals = deals.filter(deal => deal.status === 'active');
  const wonDeals = deals.filter(deal => deal.status === 'won');
  const qualifiedContacts = getContactsByStatus('qualified');
  const conversionRate = getConversionRate();

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Contacts</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{contacts.length}</div>
            <p className="text-xs text-muted-foreground">
              {qualifiedContacts.length} qualified leads
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Pipeline</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(getActiveDealValue())}</div>
            <p className="text-xs text-muted-foreground">
              {activeDeals.length} active deals
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue Won</CardTitle>
            <Trophy className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(getWonDealValue())}</div>
            <p className="text-xs text-muted-foreground">
              {wonDeals.length} deals closed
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
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="ai-insights">
            <Brain className="h-4 w-4 mr-1" />
            AI Insights
          </TabsTrigger>
          <TabsTrigger value="recommendations">
            <Lightbulb className="h-4 w-4 mr-1" />
            Smart Actions
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <BarChart3 className="h-4 w-4 mr-1" />
            Predictive
          </TabsTrigger>
          <TabsTrigger value="quick-actions">Quick Actions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Lead Status Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Lead Status Distribution</CardTitle>
                <CardDescription>Current status of all contacts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost'].map((status) => {
                  const count = getContactsByStatus(status).length;
                  const percentage = contacts.length > 0 ? (count / contacts.length) * 100 : 0;
                  
                  return (
                    <div key={status} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant={status === 'closed_won' ? 'default' : status === 'closed_lost' ? 'destructive' : 'secondary'}>
                          {status.replace('_', ' ').toUpperCase()}
                        </Badge>
                        <span className="text-sm">{count} contacts</span>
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

            {/* Deal Stages */}
            <Card>
              <CardHeader>
                <CardTitle>Deal Stages</CardTitle>
                <CardDescription>Deals by sales stage</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {['prospecting', 'qualification', 'proposal', 'negotiation', 'closed_won', 'closed_lost'].map((stage) => {
                  const stageDeals = getDealsByStage(stage);
                  const value = stageDeals.reduce((sum, deal) => sum + deal.deal_value, 0);
                  
                  return (
                    <div key={stage} className="flex items-center justify-between">
                      <div>
                        <span className="font-medium">{stage.replace('_', ' ').toUpperCase()}</span>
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

        <TabsContent value="pipeline">
          <Card>
            <CardHeader>
              <CardTitle>Sales Pipeline</CardTitle>
              <CardDescription>Active deals in your sales pipeline</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activeDeals.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No active deals in the pipeline
                  </div>
                ) : (
                  activeDeals.map((deal) => (
                    <div key={deal.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium">{deal.title}</span>
                          <Badge variant="secondary">
                            {deal.stage.replace('_', ' ')}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {deal.contact?.first_name} {deal.contact?.last_name} 
                          {deal.contact?.company && ` • ${deal.contact.company}`}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span>Probability: {deal.probability}%</span>
                          {deal.expected_close_date && (
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Expected: {new Date(deal.expected_close_date).toLocaleDateString()}
                            </span>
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
          <Card>
            <CardHeader>
              <CardTitle>Recent Activities</CardTitle>
              <CardDescription>Latest interactions and activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activities.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No activities recorded yet
                  </div>
                ) : (
                  activities.slice(0, 10).map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3 p-3 border rounded-lg">
                      <div className="mt-1">
                        {activity.activity_type === 'call' && <Phone className="h-4 w-4 text-blue-600" />}
                        {activity.activity_type === 'email' && <Mail className="h-4 w-4 text-green-600" />}
                        {activity.activity_type === 'meeting' && <Calendar className="h-4 w-4 text-purple-600" />}
                        {activity.activity_type === 'task' && <Clock className="h-4 w-4 text-orange-600" />}
                        {activity.activity_type === 'note' && <Mail className="h-4 w-4 text-gray-600" />}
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
                          <span>{new Date(activity.activity_date).toLocaleDateString()}</span>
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
        </TabsContent>

        <TabsContent value="ai-insights" className="space-y-6">
          <AIInsights dealData={deals} contactData={contacts} />
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-6">
          <SmartRecommendations dealData={deals} contactData={contacts} />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <PredictiveAnalytics dealData={deals} contactData={contacts} />
        </TabsContent>

        <TabsContent value="quick-actions">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <AddContactDialog open={addContactOpen} onOpenChange={setAddContactOpen}>
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    Add Contact
                  </CardTitle>
                  <CardDescription>
                    Create a new contact or lead
                  </CardDescription>
                </CardHeader>
              </Card>
            </AddContactDialog>

            <AddDealDialog open={addDealOpen} onOpenChange={setAddDealOpen}>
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
            </AddDealDialog>

            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Log Activity
                </CardTitle>
                <CardDescription>
                  Record a call, meeting, or interaction
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};