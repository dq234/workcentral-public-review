import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useMarketing } from '../hooks/useMarketing';
import { 
  Megaphone, 
  TrendingUp, 
  Users, 
  DollarSign,
  Plus,
  Search,
  Filter,
  Mail,
  Target,
  BarChart3,
  Calendar,
  Settings,
  ArrowLeft,
  Eye,
  Edit,
  Play,
  Pause,
  MessageSquare,
  Share2,
  FileText,
  Activity
} from 'lucide-react';

const MarketingCampaignHQ: React.FC = () => {
  const [activeView, setActiveView] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateCampaign, setShowCreateCampaign] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    title: '',
    description: '',
    campaign_type: 'email',
    budget: 0,
    start_date: '',
    end_date: ''
  });

  const { campaigns, leads, loading, createCampaign } = useMarketing();

  const handleCreateCampaign = async () => {
    await createCampaign(newCampaign);
    setShowCreateCampaign(false);
    setNewCampaign({
      title: '',
      description: '',
      campaign_type: 'email',
      budget: 0,
      start_date: '',
      end_date: ''
    });
  };

  const kpiData = [
    {
      title: 'Active Campaigns',
      value: campaigns.filter(c => c.status === 'active').length.toString(),
      change: '+2 this month',
      trend: 'up',
      icon: <Megaphone className="h-5 w-5 text-primary" />
    },
    {
      title: 'Total Leads',
      value: leads.length.toString(),
      change: '+47 this week',
      trend: 'up',
      icon: <Users className="h-5 w-5 text-success" />
    },
    {
      title: 'Campaign Budget',
      value: `₦${(campaigns.reduce((sum, c) => sum + (c.budget || 0), 0) / 1000000).toFixed(1)}M`,
      change: '+₦500K allocated',
      trend: 'up',
      icon: <DollarSign className="h-5 w-5 text-primary" />
    },
    {
      title: 'Conversion Rate',
      value: '3.2%',
      change: '+0.5% improvement',
      trend: 'up',
      icon: <Target className="h-5 w-5 text-warning" />
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'paused': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'completed': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <div className="w-80 border-r border-border bg-card">
          <div className="h-16 border-b border-border flex items-center px-6">
            <ArrowLeft className="h-5 w-5 mr-3 text-muted-foreground" />
            <div>
              <h1 className="text-lg font-semibold">Marketing & Campaign HQ</h1>
              <p className="text-sm text-muted-foreground">Unified marketing operations</p>
            </div>
          </div>
          <div className="p-4">
            <div className="animate-pulse space-y-2">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-8 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading marketing data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-80 border-r border-border bg-card">
        <div className="h-16 border-b border-border flex items-center px-6">
          <Button variant="ghost" size="sm" className="mr-3">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-lg font-semibold">Marketing & Campaign HQ</h1>
            <p className="text-sm text-muted-foreground">Unified marketing operations</p>
          </div>
        </div>
        
        <div className="p-4 space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              CAMPAIGNS
            </h3>
            <div className="space-y-1">
              {[
                { icon: BarChart3, label: 'Marketing Dashboard', view: 'overview' },
                { icon: Megaphone, label: 'Campaign Management', view: 'campaigns' },
                { icon: Users, label: 'Lead Management', view: 'leads' },
                { icon: Target, label: 'Audience Insights', view: 'audience' }
              ].map((item) => (
                <Button
                  key={item.label}
                  variant={activeView === item.view ? "default" : "ghost"}
                  className="w-full justify-start h-auto p-3"
                  onClick={() => setActiveView(item.view)}
                >
                  <item.icon className="h-4 w-4 mr-3" />
                  <span className="text-sm">{item.label}</span>
                </Button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              CONTENT & ASSETS
            </h3>
            <div className="space-y-1">
              {[
                { icon: FileText, label: 'Content Library', view: 'content' },
                { icon: Mail, label: 'Email Templates', view: 'templates' },
                { icon: Share2, label: 'Social Media', view: 'social' }
              ].map((item) => (
                <Button
                  key={item.label}
                  variant={activeView === item.view ? "default" : "ghost"}
                  className="w-full justify-start h-auto p-3"
                  onClick={() => setActiveView(item.view)}
                >
                  <item.icon className="h-4 w-4 mr-3" />
                  <span className="text-sm">{item.label}</span>
                </Button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              ANALYTICS & REPORTS
            </h3>
            <div className="space-y-1">
              {[
                { icon: TrendingUp, label: 'Performance Analytics', view: 'analytics' },
                { icon: Activity, label: 'Campaign Reports', view: 'reports' },
                { icon: Settings, label: 'Marketing Settings', view: 'settings' }
              ].map((item) => (
                <Button
                  key={item.label}
                  variant={activeView === item.view ? "default" : "ghost"}
                  className="w-full justify-start h-auto p-3"
                  onClick={() => setActiveView(item.view)}
                >
                  <item.icon className="h-4 w-4 mr-3" />
                  <span className="text-sm">{item.label}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="h-16 border-b border-border bg-card flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search campaigns, leads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <Dialog open={showCreateCampaign} onOpenChange={setShowCreateCampaign}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  New Campaign
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Campaign</DialogTitle>
                  <DialogDescription>Launch a new marketing campaign</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title">Campaign Name</Label>
                    <Input
                      id="title"
                      value={newCampaign.title}
                      onChange={(e) => setNewCampaign(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Enter campaign name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={newCampaign.description}
                      onChange={(e) => setNewCampaign(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Campaign description"
                    />
                  </div>
                  <div>
                    <Label htmlFor="budget">Budget (₦)</Label>
                    <Input
                      id="budget"
                      type="number"
                      value={newCampaign.budget}
                      onChange={(e) => setNewCampaign(prev => ({ ...prev, budget: Number(e.target.value) }))}
                      placeholder="0"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowCreateCampaign(false)}>Cancel</Button>
                    <Button onClick={handleCreateCampaign} disabled={!newCampaign.title}>Create Campaign</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6 bg-muted/30">
          {activeView === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold">Marketing Operations Overview</h1>
                <p className="text-muted-foreground">Comprehensive marketing management and campaign insights</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {kpiData.map((kpi, index) => (
                  <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
                      {kpi.icon}
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{kpi.value}</div>
                      <p className={`text-xs mt-1 flex items-center ${kpi.trend === 'up' ? 'text-success' : 'text-destructive'}`}>
                        <TrendingUp className="h-3 w-3 mr-1" />
                        {kpi.change}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Recent Campaigns */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Campaigns</CardTitle>
                  <CardDescription>Latest marketing campaigns and their performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {campaigns.slice(0, 3).map((campaign) => (
                      <div key={campaign.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-semibold text-lg">{campaign.title}</h3>
                            <p className="text-muted-foreground">{campaign.description}</p>
                          </div>
                          <Badge className={getStatusColor(campaign.status)}>
                            {campaign.status}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Budget:</span>
                            <p className="font-medium">₦{(campaign.budget || 0).toLocaleString()}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Spent:</span>
                            <p className="font-medium">₦{(campaign.spent_amount || 0).toLocaleString()}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Start Date:</span>
                            <p className="font-medium">{campaign.start_date}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Type:</span>
                            <p className="font-medium capitalize">{campaign.campaign_type}</p>
                          </div>
                        </div>
                        <div className="mt-3">
                          <div className="flex justify-between text-sm mb-1">
                            <span>Budget Usage</span>
                            <span>{campaign.budget ? Math.round(((campaign.spent_amount || 0) / campaign.budget) * 100) : 0}%</span>
                          </div>
                          <Progress value={campaign.budget ? ((campaign.spent_amount || 0) / campaign.budget) * 100 : 0} className="h-2" />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeView === 'campaigns' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Campaign Management</h2>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  New Campaign
                </Button>
              </div>
              
              <div className="grid gap-4">
                {campaigns.map((campaign) => (
                  <Card key={campaign.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold">{campaign.title}</h3>
                            <Badge className={getStatusColor(campaign.status)}>
                              {campaign.status}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground">{campaign.description}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          {campaign.status === 'active' ? (
                            <Button variant="outline" size="sm">
                              <Pause className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button variant="outline" size="sm">
                              <Play className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                        <div>
                          <span className="text-muted-foreground">Budget:</span>
                          <p className="font-medium">₦{(campaign.budget || 0).toLocaleString()}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Spent:</span>
                          <p className="font-medium">₦{(campaign.spent_amount || 0).toLocaleString()}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Duration:</span>
                          <p className="font-medium">{campaign.start_date} - {campaign.end_date}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Type:</span>
                          <p className="font-medium capitalize">{campaign.campaign_type}</p>
                        </div>
                      </div>

                      {campaign.campaign_data && typeof campaign.campaign_data === 'object' && Object.keys(campaign.campaign_data).length > 0 && (
                        <div className="border-t pt-4">
                          <h4 className="font-medium mb-2">Campaign Data</h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            {Object.entries(campaign.campaign_data).map(([key, value]) => (
                              <div key={key}>
                                <span className="text-muted-foreground capitalize">{key.replace('_', ' ')}:</span>
                                <p className="font-medium">{typeof value === 'number' ? value.toLocaleString() : String(value)}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeView === 'leads' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Lead Management</h2>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Lead
                </Button>
              </div>
              
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {leads.map((lead) => (
                      <div key={lead.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-medium">{lead.first_name} {lead.last_name}</h3>
                            <p className="text-sm text-muted-foreground">{lead.email}</p>
                            {lead.company && (
                              <p className="text-sm text-muted-foreground">{lead.company}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <Badge variant="outline" className="mb-1">
                              Score: {lead.score}
                            </Badge>
                            <Badge className={getStatusColor(lead.status)}>
                              {lead.status}
                            </Badge>
                          </div>
                        </div>
                        {lead.notes && (
                          <p className="text-sm text-muted-foreground mt-2">{lead.notes}</p>
                        )}
                        <div className="flex justify-between items-center mt-3 text-xs text-muted-foreground">
                          <span>Source: {lead.source}</span>
                          <span>Created: {new Date(lead.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Placeholder views for other sections */}
          {['audience', 'content', 'templates', 'social', 'analytics', 'reports', 'settings'].includes(activeView) && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold capitalize">{activeView.replace('_', ' ')}</h2>
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="text-muted-foreground">
                    <BarChart3 className="h-16 w-16 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">{activeView.charAt(0).toUpperCase() + activeView.slice(1)} Module</h3>
                    <p>This section is being developed with advanced marketing features.</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MarketingCampaignHQ;