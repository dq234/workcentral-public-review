import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Users, Target, DollarSign, TrendingUp, Calendar, Phone, 
  Mail, Award, AlertTriangle, CheckCircle, Clock, Building
} from 'lucide-react';
import { useSalesforceData } from '../hooks/useSalesforceData';
import { useSalesforce } from '../hooks/useSalesforce';

const CRMDashboard = () => {
  const { leads, deals, activities, isLoading } = useSalesforceData();
  const { salesStats } = useSalesforce();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-muted rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // Calculate real-time metrics
  const metrics = {
    totalLeads: leads.length,
    qualifiedLeads: leads.filter(l => l.status === 'qualified').length,
    convertedLeads: leads.filter(l => l.status === 'converted').length,
    totalDeals: deals.length,
    openDeals: deals.filter(d => d.status === 'open').length,
    wonDeals: deals.filter(d => d.status === 'won').length,
    totalActivities: activities.length,
    todayActivities: activities.filter(a => {
      const today = new Date().toDateString();
      const activityDate = new Date(a.dueDate || '').toDateString();
      return activityDate === today;
    }).length,
    overdueActivities: activities.filter(a => {
      if (a.status === 'completed') return false;
      return new Date(a.dueDate || '') < new Date();
    }).length,
    avgLeadScore: leads.length > 0 ? leads.reduce((sum, l) => sum + l.score, 0) / leads.length : 0,
    conversionRate: leads.length > 0 ? (leads.filter(l => l.status === 'converted').length / leads.length) * 100 : 0,
    pipelineValue: deals.filter(d => d.status === 'open').reduce((sum, d) => sum + d.value, 0),
    avgDealValue: deals.length > 0 ? deals.reduce((sum, d) => sum + d.value, 0) / deals.length : 0,
    winRate: deals.filter(d => d.status !== 'open').length > 0 ? 
      (deals.filter(d => d.status === 'won').length / deals.filter(d => d.status !== 'open').length) * 100 : 0
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Lead Metrics */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Leads</p>
                <p className="text-3xl font-bold text-blue-600">{metrics.totalLeads}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    {metrics.qualifiedLeads} qualified
                  </Badge>
                  <Badge variant="outline" className="text-xs text-green-600">
                    {metrics.convertedLeads} converted
                  </Badge>
                </div>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        {/* Pipeline Value */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pipeline Value</p>
                <p className="text-3xl font-bold text-green-600">
                  {formatCurrency(metrics.pipelineValue)}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    {metrics.openDeals} open deals
                  </Badge>
                </div>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        {/* Conversion Rate */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Conversion Rate</p>
                <p className="text-3xl font-bold text-purple-600">
                  {metrics.conversionRate.toFixed(1)}%
                </p>
                <Progress value={metrics.conversionRate} className="mt-2 h-2" />
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        {/* Activities Today */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Activities Today</p>
                <p className="text-3xl font-bold text-orange-600">{metrics.todayActivities}</p>
                {metrics.overdueActivities > 0 && (
                  <div className="flex items-center gap-1 mt-1">
                    <AlertTriangle className="h-3 w-3 text-red-600" />
                    <span className="text-xs text-red-600">{metrics.overdueActivities} overdue</span>
                  </div>
                )}
              </div>
              <Calendar className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-yellow-600" />
              Lead Quality
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Average Lead Score</span>
                <span className="font-bold text-lg">{metrics.avgLeadScore.toFixed(0)}</span>
              </div>
              <Progress value={metrics.avgLeadScore} className="h-2" />
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="text-center">
                  <p className="text-red-600 font-medium">{leads.filter(l => l.score < 50).length}</p>
                  <p className="text-muted-foreground">Low</p>
                </div>
                <div className="text-center">
                  <p className="text-yellow-600 font-medium">{leads.filter(l => l.score >= 50 && l.score < 80).length}</p>
                  <p className="text-muted-foreground">Medium</p>
                </div>
                <div className="text-center">
                  <p className="text-green-600 font-medium">{leads.filter(l => l.score >= 80).length}</p>
                  <p className="text-muted-foreground">High</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              Sales Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Win Rate</span>
                <span className="font-bold text-lg text-green-600">{metrics.winRate.toFixed(1)}%</span>
              </div>
              <Progress value={metrics.winRate} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{metrics.wonDeals} won</span>
                <span>{deals.filter(d => d.status === 'lost').length} lost</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-purple-600" />
              Activity Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-blue-600" />
                  <span className="text-sm">Calls</span>
                </div>
                <span className="font-medium">{activities.filter(a => a.type === 'call').length}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Emails</span>
                </div>
                <span className="font-medium">{activities.filter(a => a.type === 'email').length}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-purple-600" />
                  <span className="text-sm">Meetings</span>
                </div>
                <span className="font-medium">{activities.filter(a => a.type === 'meeting').length}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Recent Activities
              </div>
              <Button variant="outline" size="sm">View All</Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activities.slice(0, 5).map((activity) => (
                <div key={activity.id} className="flex items-center gap-3 p-2 hover:bg-muted rounded-lg transition-colors">
                  <div className="p-2 rounded-full bg-blue-100">
                    {activity.type === 'call' && <Phone className="h-3 w-3 text-blue-600" />}
                    {activity.type === 'email' && <Mail className="h-3 w-3 text-green-600" />}
                    {activity.type === 'meeting' && <Calendar className="h-3 w-3 text-purple-600" />}
                    {!['call', 'email', 'meeting'].includes(activity.type) && <CheckCircle className="h-3 w-3 text-gray-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{activity.subject}</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.relatedTo.type}: {activity.relatedTo.id}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {activity.status}
                  </Badge>
                </div>
              ))}
              {activities.length === 0 && (
                <div className="text-center py-4">
                  <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No recent activities</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              Alerts & Reminders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {/* Overdue Activities */}
              {metrics.overdueActivities > 0 && (
                <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-900">
                      {metrics.overdueActivities} Overdue Activities
                    </p>
                    <p className="text-xs text-red-700">Review and reschedule</p>
                  </div>
                  <Button size="sm" variant="outline">Review</Button>
                </div>
              )}

              {/* Low Quality Leads */}
              {leads.filter(l => l.score < 30).length > 0 && (
                <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                  <Users className="h-4 w-4 text-yellow-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-yellow-900">
                      {leads.filter(l => l.score < 30).length} Low Quality Leads
                    </p>
                    <p className="text-xs text-yellow-700">Consider nurturing or disqualifying</p>
                  </div>
                  <Button size="sm" variant="outline">Review</Button>
                </div>
              )}

              {/* Stale Deals */}
              {deals.filter(d => {
                const daysSinceUpdate = Math.floor((new Date().getTime() - new Date(d.updatedAt).getTime()) / (1000 * 60 * 60 * 24));
                return daysSinceUpdate > 7 && d.status === 'open';
              }).length > 0 && (
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                  <Target className="h-4 w-4 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-blue-900">
                      {deals.filter(d => {
                        const daysSinceUpdate = Math.floor((new Date().getTime() - new Date(d.updatedAt).getTime()) / (1000 * 60 * 60 * 24));
                        return daysSinceUpdate > 7 && d.status === 'open';
                      }).length} Stale Deals
                    </p>
                    <p className="text-xs text-blue-700">No activity in 7+ days</p>
                  </div>
                  <Button size="sm" variant="outline">Follow Up</Button>
                </div>
              )}

              {/* All Good */}
              {metrics.overdueActivities === 0 && 
               leads.filter(l => l.score < 30).length === 0 && 
               deals.filter(d => {
                 const daysSinceUpdate = Math.floor((new Date().getTime() - new Date(d.updatedAt).getTime()) / (1000 * 60 * 60 * 24));
                 return daysSinceUpdate > 7 && d.status === 'open';
               }).length === 0 && (
                <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-green-900">All Systems Good</p>
                    <p className="text-xs text-green-700">No urgent items require attention</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Button className="h-16 flex flex-col gap-1">
          <Users className="h-5 w-5" />
          <span className="text-sm">Add Lead</span>
        </Button>
        <Button variant="outline" className="h-16 flex flex-col gap-1">
          <Target className="h-5 w-5" />
          <span className="text-sm">Create Deal</span>
        </Button>
        <Button variant="outline" className="h-16 flex flex-col gap-1">
          <Phone className="h-5 w-5" />
          <span className="text-sm">Log Call</span>
        </Button>
        <Button variant="outline" className="h-16 flex flex-col gap-1">
          <Building className="h-5 w-5" />
          <span className="text-sm">Add Account</span>
        </Button>
      </div>
    </div>
  );
};

export default CRMDashboard;