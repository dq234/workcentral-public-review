import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import {
  Workflow,
  Plus,
  Play,
  Pause,
  Edit,
  Trash2,
  Users,
  Mail,
  Calendar,
  Target,
  Settings,
  BarChart,
  Zap,
  Filter,
  GitBranch,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  UserPlus,
  ShoppingCart,
  Star,
  MessageSquare
} from 'lucide-react';
import { toast } from 'sonner';

interface AutomationRule {
  id: string;
  name: string;
  description: string;
  trigger: {
    type: 'email_opened' | 'link_clicked' | 'form_submitted' | 'page_visited' | 'tag_added' | 'purchase_made' | 'date_trigger';
    conditions: any;
  };
  actions: Array<{
    type: 'send_email' | 'add_tag' | 'remove_tag' | 'move_list' | 'update_field' | 'webhook' | 'delay';
    config: any;
  }>;
  status: 'active' | 'paused' | 'draft';
  created_at: string;
  last_triggered: string;
  trigger_count: number;
  success_rate: number;
}

interface LeadScoringRule {
  id: string;
  name: string;
  criteria: {
    email_opens: number;
    link_clicks: number;
    page_visits: number;
    form_submissions: number;
    purchase_history: boolean;
    engagement_recency: number;
  };
  score_values: {
    email_opens: number;
    link_clicks: number;
    page_visits: number;
    form_submissions: number;
    purchase_history: number;
    engagement_recency: number;
  };
  threshold_hot: number;
  threshold_warm: number;
  is_active: boolean;
}

interface CustomerJourney {
  id: string;
  name: string;
  description: string;
  stages: Array<{
    id: string;
    name: string;
    triggers: string[];
    actions: string[];
    duration: number;
  }>;
  status: 'active' | 'draft' | 'completed';
  participants: number;
  completion_rate: number;
  avg_time_to_complete: number;
}

export const MarketingAutomation: React.FC = () => {
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>([
    {
      id: '1',
      name: 'Welcome Email Series',
      description: 'Send welcome emails to new subscribers',
      trigger: {
        type: 'form_submitted',
        conditions: { form_id: 'newsletter-signup' }
      },
      actions: [
        { type: 'delay', config: { minutes: 5 } },
        { type: 'send_email', config: { template_id: 'welcome-email-1' } },
        { type: 'delay', config: { days: 1 } },
        { type: 'send_email', config: { template_id: 'welcome-email-2' } }
      ],
      status: 'active',
      created_at: '2024-01-15',
      last_triggered: '2024-01-23 10:30',
      trigger_count: 245,
      success_rate: 94.2
    },
    {
      id: '2',
      name: 'Abandoned Cart Recovery',
      description: 'Re-engage users who abandoned their cart',
      trigger: {
        type: 'page_visited',
        conditions: { page: '/cart', action: 'abandoned' }
      },
      actions: [
        { type: 'delay', config: { hours: 2 } },
        { type: 'send_email', config: { template_id: 'cart-reminder-1' } },
        { type: 'delay', config: { days: 1 } },
        { type: 'send_email', config: { template_id: 'cart-reminder-2' } }
      ],
      status: 'active',
      created_at: '2024-01-10',
      last_triggered: '2024-01-23 14:15',
      trigger_count: 89,
      success_rate: 67.4
    }
  ]);

  const [leadScoringRules, setLeadScoringRules] = useState<LeadScoringRule[]>([
    {
      id: '1',
      name: 'Standard Lead Scoring',
      criteria: {
        email_opens: 5,
        link_clicks: 3,
        page_visits: 10,
        form_submissions: 1,
        purchase_history: true,
        engagement_recency: 30
      },
      score_values: {
        email_opens: 2,
        link_clicks: 5,
        page_visits: 1,
        form_submissions: 10,
        purchase_history: 20,
        engagement_recency: 3
      },
      threshold_hot: 80,
      threshold_warm: 40,
      is_active: true
    }
  ]);

  const [customerJourneys, setCustomerJourneys] = useState<CustomerJourney[]>([
    {
      id: '1',
      name: 'New Customer Onboarding',
      description: 'Guide new customers through their first 30 days',
      stages: [
        {
          id: 'stage-1',
          name: 'Welcome & Setup',
          triggers: ['account_created'],
          actions: ['send_welcome_email', 'setup_guide'],
          duration: 1
        },
        {
          id: 'stage-2',
          name: 'First Purchase',
          triggers: ['product_viewed', 'cart_created'],
          actions: ['send_recommendation', 'offer_discount'],
          duration: 7
        },
        {
          id: 'stage-3',
          name: 'Engagement & Retention',
          triggers: ['purchase_completed'],
          actions: ['request_review', 'cross_sell'],
          duration: 22
        }
      ],
      status: 'active',
      participants: 1250,
      completion_rate: 78.3,
      avg_time_to_complete: 18.5
    }
  ]);

  const [selectedAutomation, setSelectedAutomation] = useState<AutomationRule | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const triggerTypes = [
    { value: 'email_opened', label: 'Email Opened', icon: Mail },
    { value: 'link_clicked', label: 'Link Clicked', icon: Target },
    { value: 'form_submitted', label: 'Form Submitted', icon: UserPlus },
    { value: 'page_visited', label: 'Page Visited', icon: Users },
    { value: 'tag_added', label: 'Tag Added', icon: Star },
    { value: 'purchase_made', label: 'Purchase Made', icon: ShoppingCart },
    { value: 'date_trigger', label: 'Date/Time Trigger', icon: Calendar }
  ];

  const actionTypes = [
    { value: 'send_email', label: 'Send Email', icon: Mail },
    { value: 'add_tag', label: 'Add Tag', icon: Star },
    { value: 'remove_tag', label: 'Remove Tag', icon: XCircle },
    { value: 'move_list', label: 'Move to List', icon: Users },
    { value: 'update_field', label: 'Update Field', icon: Edit },
    { value: 'webhook', label: 'Webhook', icon: Zap },
    { value: 'delay', label: 'Delay', icon: Clock }
  ];

  const createNewAutomation = () => {
    const newAutomation: AutomationRule = {
      id: Date.now().toString(),
      name: '',
      description: '',
      trigger: {
        type: 'email_opened',
        conditions: {}
      },
      actions: [],
      status: 'draft',
      created_at: new Date().toISOString().split('T')[0],
      last_triggered: '',
      trigger_count: 0,
      success_rate: 0
    };

    setSelectedAutomation(newAutomation);
    setIsCreating(true);
  };

  const saveAutomation = () => {
    if (!selectedAutomation) return;

    if (isCreating) {
      setAutomationRules(prev => [selectedAutomation, ...prev]);
      setIsCreating(false);
      toast.success('Automation rule created successfully');
    } else {
      setAutomationRules(prev => prev.map(rule =>
        rule.id === selectedAutomation.id ? selectedAutomation : rule
      ));
      toast.success('Automation rule updated successfully');
    }

    setSelectedAutomation(null);
  };

  const toggleAutomationStatus = (automationId: string) => {
    setAutomationRules(prev => prev.map(rule => {
      if (rule.id === automationId) {
        const newStatus = rule.status === 'active' ? 'paused' : 'active';
        toast.success(`Automation ${newStatus === 'active' ? 'activated' : 'paused'}`);
        return { ...rule, status: newStatus };
      }
      return rule;
    }));
  };

  const deleteAutomation = (automationId: string) => {
    setAutomationRules(prev => prev.filter(rule => rule.id !== automationId));
    toast.success('Automation rule deleted');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'paused': return 'bg-yellow-500';
      case 'draft': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return CheckCircle;
      case 'paused': return Pause;
      case 'draft': return AlertCircle;
      default: return AlertCircle;
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="workflows" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="workflows">Workflows</TabsTrigger>
          <TabsTrigger value="lead-scoring">Lead Scoring</TabsTrigger>
          <TabsTrigger value="journeys">Customer Journeys</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="workflows" className="space-y-6">
          {!selectedAutomation && !isCreating && (
            <>
              {/* Automation Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Workflow className="h-4 w-4" />
                      Active Workflows
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {automationRules.filter(rule => rule.status === 'active').length}
                    </div>
                    <p className="text-xs text-green-600">+2 this month</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Zap className="h-4 w-4" />
                      Total Triggers
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {automationRules.reduce((sum, rule) => sum + rule.trigger_count, 0)}
                    </div>
                    <p className="text-xs text-green-600">+156 this week</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Avg Success Rate
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {(automationRules.reduce((sum, rule) => sum + rule.success_rate, 0) / automationRules.length).toFixed(1)}%
                    </div>
                    <p className="text-xs text-green-600">+3.2% this month</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Active Contacts
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">2,847</div>
                    <p className="text-xs text-green-600">+89 this week</p>
                  </CardContent>
                </Card>
              </div>

              {/* Automation Rules List */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Automation Workflows</CardTitle>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <Filter className="h-4 w-4 mr-2" />
                        Filter
                      </Button>
                      <Button onClick={createNewAutomation}>
                        <Plus className="h-4 w-4 mr-2" />
                        Create Workflow
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {automationRules.map(rule => {
                      const StatusIcon = getStatusIcon(rule.status);
                      return (
                        <div key={rule.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <StatusIcon className="h-5 w-5 text-primary" />
                                <h3 className="font-medium">{rule.name}</h3>
                                <Badge className={getStatusColor(rule.status)}>
                                  {rule.status}
                                </Badge>
                              </div>
                              
                              <p className="text-sm text-muted-foreground mb-3">
                                {rule.description}
                              </p>
                              
                              <div className="grid grid-cols-4 gap-4 text-sm">
                                <div>
                                  <span className="text-muted-foreground">Triggers:</span>
                                  <div className="font-medium">{rule.trigger_count}</div>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Success Rate:</span>
                                  <div className="font-medium">{rule.success_rate}%</div>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Last Triggered:</span>
                                  <div className="font-medium">{rule.last_triggered || 'Never'}</div>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Actions:</span>
                                  <div className="font-medium">{rule.actions.length}</div>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2 ml-4">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setSelectedAutomation(rule)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => toggleAutomationStatus(rule.id)}
                              >
                                {rule.status === 'active' ? 
                                  <Pause className="h-4 w-4" /> : 
                                  <Play className="h-4 w-4" />
                                }
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => deleteAutomation(rule.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {/* Automation Builder */}
          {(selectedAutomation || isCreating) && selectedAutomation && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {isCreating ? 'Create New Workflow' : 'Edit Workflow'}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedAutomation(null);
                        setIsCreating(false);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button onClick={saveAutomation}>
                      {isCreating ? 'Create Workflow' : 'Save Changes'}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Basic Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="workflowName">Workflow Name</Label>
                      <Input
                        id="workflowName"
                        value={selectedAutomation.name}
                        onChange={(e) => setSelectedAutomation(prev => prev ? { ...prev, name: e.target.value } : null)}
                        placeholder="Enter workflow name"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="workflowStatus">Status</Label>
                      <Select
                        value={selectedAutomation.status}
                        onValueChange={(value: any) => setSelectedAutomation(prev => prev ? { ...prev, status: value } : null)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="paused">Paused</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      value={selectedAutomation.description}
                      onChange={(e) => setSelectedAutomation(prev => prev ? { ...prev, description: e.target.value } : null)}
                      placeholder="Describe what this workflow does"
                    />
                  </div>

                  {/* Trigger Configuration */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Trigger</h3>
                    <div className="p-4 border rounded-lg bg-muted/50">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>Trigger Type</Label>
                          <Select
                            value={selectedAutomation.trigger.type}
                            onValueChange={(value: any) => setSelectedAutomation(prev => prev ? {
                              ...prev,
                              trigger: { ...prev.trigger, type: value }
                            } : null)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {triggerTypes.map(trigger => {
                                const TriggerIcon = trigger.icon;
                                return (
                                  <SelectItem key={trigger.value} value={trigger.value}>
                                    <div className="flex items-center gap-2">
                                      <TriggerIcon className="h-4 w-4" />
                                      {trigger.label}
                                    </div>
                                  </SelectItem>
                                );
                              })}
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <Label>Condition</Label>
                          <Input
                            placeholder="Enter trigger condition"
                            onChange={(e) => setSelectedAutomation(prev => prev ? {
                              ...prev,
                              trigger: { ...prev.trigger, conditions: { value: e.target.value } }
                            } : null)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions Configuration */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-medium">Actions</h3>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (selectedAutomation) {
                            setSelectedAutomation(prev => prev ? {
                              ...prev,
                              actions: [...prev.actions, { type: 'send_email', config: {} }]
                            } : null);
                          }
                        }}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Action
                      </Button>
                    </div>
                    
                    <div className="space-y-3">
                      {selectedAutomation.actions.map((action, index) => (
                        <div key={index} className="p-4 border rounded-lg bg-card">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-bold">
                              {index + 1}
                            </div>
                            
                            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <Label>Action Type</Label>
                                <Select
                                  value={action.type}
                                  onValueChange={(value: any) => {
                                    const updatedActions = [...selectedAutomation.actions];
                                    updatedActions[index] = { ...action, type: value };
                                    setSelectedAutomation(prev => prev ? { ...prev, actions: updatedActions } : null);
                                  }}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {actionTypes.map(actionType => {
                                      const ActionIcon = actionType.icon;
                                      return (
                                        <SelectItem key={actionType.value} value={actionType.value}>
                                          <div className="flex items-center gap-2">
                                            <ActionIcon className="h-4 w-4" />
                                            {actionType.label}
                                          </div>
                                        </SelectItem>
                                      );
                                    })}
                                  </SelectContent>
                                </Select>
                              </div>
                              
                              <div>
                                <Label>Configuration</Label>
                                <Input
                                  placeholder="Action configuration"
                                  onChange={(e) => {
                                    const updatedActions = [...selectedAutomation.actions];
                                    updatedActions[index] = { ...action, config: { value: e.target.value } };
                                    setSelectedAutomation(prev => prev ? { ...prev, actions: updatedActions } : null);
                                  }}
                                />
                              </div>
                            </div>
                            
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                const updatedActions = selectedAutomation.actions.filter((_, i) => i !== index);
                                setSelectedAutomation(prev => prev ? { ...prev, actions: updatedActions } : null);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                      
                      {selectedAutomation.actions.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                          <GitBranch className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>No actions configured yet. Add your first action above.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="lead-scoring" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Lead Scoring Rules</CardTitle>
                  <CardDescription>
                    Automatically score leads based on behavior and engagement
                  </CardDescription>
                </div>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Scoring Rule
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {leadScoringRules.map(rule => (
                <div key={rule.id} className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">{rule.name}</h3>
                    <div className="flex items-center gap-2">
                      <Switch checked={rule.is_active} />
                      <span className="text-sm">{rule.is_active ? 'Active' : 'Inactive'}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-3">Scoring Criteria</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-2 bg-muted rounded">
                          <span>Email Opens</span>
                          <Badge variant="outline">+{rule.score_values.email_opens} points</Badge>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-muted rounded">
                          <span>Link Clicks</span>
                          <Badge variant="outline">+{rule.score_values.link_clicks} points</Badge>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-muted rounded">
                          <span>Page Visits</span>
                          <Badge variant="outline">+{rule.score_values.page_visits} points</Badge>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-muted rounded">
                          <span>Form Submissions</span>
                          <Badge variant="outline">+{rule.score_values.form_submissions} points</Badge>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-muted rounded">
                          <span>Purchase History</span>
                          <Badge variant="outline">+{rule.score_values.purchase_history} points</Badge>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-3">Lead Temperature</h4>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 p-3 bg-red-50 border border-red-200 rounded">
                          <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                          <div>
                            <div className="font-medium">Hot Leads</div>
                            <div className="text-sm text-muted-foreground">{rule.threshold_hot}+ points</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-orange-50 border border-orange-200 rounded">
                          <div className="w-4 h-4 bg-orange-500 rounded-full"></div>
                          <div>
                            <div className="font-medium">Warm Leads</div>
                            <div className="text-sm text-muted-foreground">{rule.threshold_warm}-{rule.threshold_hot-1} points</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded">
                          <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                          <div>
                            <div className="font-medium">Cold Leads</div>
                            <div className="text-sm text-muted-foreground">0-{rule.threshold_warm-1} points</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="journeys" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Customer Journeys</CardTitle>
                  <CardDescription>
                    Multi-stage customer engagement workflows
                  </CardDescription>
                </div>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Journey
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {customerJourneys.map(journey => (
                  <Card key={journey.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-lg">{journey.name}</CardTitle>
                          <CardDescription>{journey.description}</CardDescription>
                        </div>
                        <Badge className={getStatusColor(journey.status)}>
                          {journey.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        <div className="text-center">
                          <div className="text-2xl font-bold">{journey.participants}</div>
                          <div className="text-sm text-muted-foreground">Participants</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold">{journey.completion_rate}%</div>
                          <div className="text-sm text-muted-foreground">Completion Rate</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold">{journey.avg_time_to_complete}</div>
                          <div className="text-sm text-muted-foreground">Avg Days</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold">{journey.stages.length}</div>
                          <div className="text-sm text-muted-foreground">Stages</div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="font-medium">Journey Stages</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {journey.stages.map((stage, index) => (
                            <div key={stage.id} className="p-4 border rounded-lg">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="flex items-center justify-center w-6 h-6 bg-primary text-primary-foreground rounded-full text-xs font-bold">
                                  {index + 1}
                                </div>
                                <h5 className="font-medium">{stage.name}</h5>
                              </div>
                              <div className="text-sm text-muted-foreground mb-2">
                                Duration: {stage.duration} days
                              </div>
                              <div className="text-sm">
                                <div className="mb-1">Triggers: {stage.triggers.length}</div>
                                <div>Actions: {stage.actions.length}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Automation Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">87.3%</div>
                <p className="text-xs text-green-600">+4.2% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Lead Score Avg</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">42.8</div>
                <p className="text-xs text-green-600">+3.1 from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Journey Completion</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">78.3%</div>
                <p className="text-xs text-green-600">+2.7% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Hot Leads Generated</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">156</div>
                <p className="text-xs text-green-600">+23 this week</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Top Performing Automations</CardTitle>
              <CardDescription>Workflows with highest success rates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {automationRules
                  .sort((a, b) => b.success_rate - a.success_rate)
                  .slice(0, 5)
                  .map((rule, index) => (
                    <div key={rule.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{rule.name}</h4>
                        <p className="text-sm text-muted-foreground">{rule.description}</p>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{rule.success_rate}% success</div>
                        <div className="text-sm text-muted-foreground">{rule.trigger_count} triggers</div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};