import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { businessProcessService, type CRMAutomationRule } from '@/services/businessProcessService';
import { useToast } from '@/hooks/use-toast';
import { 
  Plus, 
  Play, 
  Pause, 
  Edit, 
  Trash2,
  Users,
  Mail,
  Phone,
  Calendar,
  Target,
  Zap,
  Settings,
  Activity,
  TrendingUp,
  CheckCircle,
  Clock,
  AlertTriangle,
  Star,
  Heart,
  Send
} from 'lucide-react';

interface CRMAutomationDashboardProps {
  workspaceId: string;
}

export const CRMAutomationDashboard: React.FC<CRMAutomationDashboardProps> = ({
  workspaceId
}) => {
  const { toast } = useToast();
  const [automationRules, setAutomationRules] = useState<CRMAutomationRule[]>([]);
  const [loading, setLoading] = useState(false);
  const [newRule, setNewRule] = useState({
    name: '',
    description: '',
    trigger_type: 'contact_created',
    actions: []
  });

  useEffect(() => {
    loadAutomationRules();
  }, [workspaceId]);

  const loadAutomationRules = async () => {
    try {
      const data = await businessProcessService.getCRMAutomationRules(workspaceId);
      setAutomationRules(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load automation rules.",
        variant: "destructive"
      });
    }
  };

  const handleCreateRule = async () => {
    try {
      setLoading(true);
      
      const ruleData = {
        ...newRule,
        workspace_id: workspaceId,
        trigger_conditions: {},
        actions: []
      };

      await businessProcessService.createCRMAutomationRule(ruleData);
      
      toast({
        title: "Automation Rule Created",
        description: "New CRM automation rule has been created successfully."
      });
      
      loadAutomationRules();
      setNewRule({
        name: '',
        description: '',
        trigger_type: 'contact_created',
        actions: []
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create automation rule.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRule = async (rule: CRMAutomationRule) => {
    try {
      await businessProcessService.updateCRMAutomationRule(rule.id, {
        is_active: !rule.is_active
      });
      
      toast({
        title: rule.is_active ? "Rule Deactivated" : "Rule Activated",
        description: `Automation rule has been ${rule.is_active ? 'deactivated' : 'activated'}.`
      });
      
      loadAutomationRules();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update automation rule.",
        variant: "destructive"
      });
    }
  };

  const getTriggerIcon = (triggerType: string) => {
    switch (triggerType) {
      case 'contact_created':
      case 'contact_updated': return Users;
      case 'deal_created':
      case 'deal_stage_changed':
      case 'deal_won':
      case 'deal_lost': return Target;
      case 'email_opened':
      case 'form_submitted': return Mail;
      default: return Zap;
    }
  };

  const getTriggerColor = (triggerType: string) => {
    if (triggerType.includes('contact')) return 'bg-blue-100 text-blue-600';
    if (triggerType.includes('deal')) return 'bg-green-100 text-green-600';
    if (triggerType.includes('email')) return 'bg-purple-100 text-purple-600';
    return 'bg-gray-100 text-gray-600';
  };

  const AutomationRuleCard = ({ rule }: { rule: CRMAutomationRule }) => {
    const TriggerIcon = getTriggerIcon(rule.trigger_type);
    const triggerTypes = businessProcessService.getCRMTriggerTypes();
    const triggerInfo = triggerTypes.find(t => t.type === rule.trigger_type);

    return (
      <Card className="relative hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${getTriggerColor(rule.trigger_type)}`}>
                <TriggerIcon className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-base">{rule.name}</CardTitle>
                <CardDescription>{rule.description}</CardDescription>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant={rule.is_active ? 'default' : 'secondary'}>
                {rule.is_active ? 'Active' : 'Paused'}
              </Badge>
              <Switch 
                checked={rule.is_active}
                onCheckedChange={() => handleToggleRule(rule)}
              />
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div>
            <div className="text-sm text-muted-foreground mb-2">Trigger</div>
            <div className="flex items-center space-x-2">
              <TriggerIcon className="h-4 w-4" />
              <span className="text-sm font-medium">{triggerInfo?.name || rule.trigger_type}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {triggerInfo?.description || 'Custom trigger condition'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Executions:</span>
              <div className="font-medium">{rule.execution_count}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Last run:</span>
              <div className="font-medium">
                {rule.last_executed ? 
                  new Date(rule.last_executed).toLocaleDateString() : 
                  'Never'
                }
              </div>
            </div>
          </div>

          <div className="pt-2 border-t">
            <div className="text-sm text-muted-foreground mb-2">Actions</div>
            <div className="flex flex-wrap gap-1">
              {rule.actions.length === 0 ? (
                <Badge variant="outline" className="text-xs">No actions configured</Badge>
              ) : (
                rule.actions.slice(0, 3).map((action: any, index: number) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {action.type}
                  </Badge>
                ))
              )}
              {rule.actions.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{rule.actions.length - 3} more
                </Badge>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex space-x-2">
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
              <Button variant="outline" size="sm">
                <Activity className="h-4 w-4 mr-1" />
                History
              </Button>
            </div>
            <Button variant="ghost" size="sm">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
        
        {rule.is_active && (
          <div className="absolute top-3 right-3">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          </div>
        )}
      </Card>
    );
  };

  const AutomationTemplates = () => {
    const templates = [
      {
        name: 'Lead Nurturing Sequence',
        description: 'Automatically send welcome emails and follow-ups to new leads',
        trigger: 'contact_created',
        actions: ['send_email', 'add_to_list', 'create_task'],
        icon: Heart,
        category: 'Lead Management'
      },
      {
        name: 'Deal Stage Notifications',
        description: 'Notify team members when deals move through pipeline stages',
        trigger: 'deal_stage_changed',
        actions: ['send_notification', 'update_contact'],
        icon: Target,
        category: 'Sales Process'
      },
      {
        name: 'Follow-up Reminder',
        description: 'Create follow-up tasks when deals have no activity',
        trigger: 'deal_inactive',
        actions: ['create_task', 'send_reminder'],
        icon: Clock,
        category: 'Task Management'
      },
      {
        name: 'Customer Onboarding',
        description: 'Automated onboarding sequence for new customers',
        trigger: 'deal_won',
        actions: ['send_welcome_email', 'create_onboarding_tasks', 'schedule_call'],
        icon: Star,
        category: 'Customer Success'
      }
    ];

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates.map((template, index) => {
          const Icon = template.icon;
          return (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-base">{template.name}</CardTitle>
                    <CardDescription className="text-sm">{template.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">{template.category}</Badge>
                    <span className="text-xs text-muted-foreground">
                      {template.actions.length} actions
                    </span>
                  </div>
                  <Button variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-1" />
                    Use Template
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  const QuickStats = () => {
    const activeRules = automationRules.filter(rule => rule.is_active).length;
    const totalExecutions = automationRules.reduce((sum, rule) => sum + rule.execution_count, 0);
    const recentActivity = automationRules.filter(rule => 
      rule.last_executed && 
      new Date(rule.last_executed) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    ).length;

    return (
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{automationRules.length}</div>
            <p className="text-xs text-muted-foreground">Total Rules</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{activeRules}</div>
            <p className="text-xs text-muted-foreground">Active</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{totalExecutions}</div>
            <p className="text-xs text-muted-foreground">Total Executions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-purple-600">{recentActivity}</div>
            <p className="text-xs text-muted-foreground">Active This Week</p>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">CRM Automation</h2>
          <p className="text-muted-foreground">
            Automate your sales and customer relationship processes with intelligent workflows
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Automation Settings
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Rule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Create Automation Rule</DialogTitle>
                <DialogDescription>
                  Set up a new CRM automation rule to streamline your processes
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <Label>Rule Name</Label>
                  <Input
                    value={newRule.name}
                    onChange={(e) => setNewRule(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Welcome New Leads"
                  />
                </div>
                
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={newRule.description}
                    onChange={(e) => setNewRule(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe what this automation does..."
                  />
                </div>
                
                <div>
                  <Label>Trigger Event</Label>
                  <Select 
                    value={newRule.trigger_type}
                    onValueChange={(value) => setNewRule(prev => ({ ...prev, trigger_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {businessProcessService.getCRMTriggerTypes().map(trigger => (
                        <SelectItem key={trigger.type} value={trigger.type}>
                          {trigger.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  onClick={handleCreateRule} 
                  disabled={loading || !newRule.name}
                  className="w-full"
                >
                  {loading ? 'Creating...' : 'Create Rule'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <QuickStats />

      <Tabs defaultValue="rules" className="space-y-4">
        <TabsList>
          <TabsTrigger value="rules">Automation Rules</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="rules" className="space-y-4">
          {automationRules.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-8">
                <Zap className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No automation rules yet</h3>
                <p className="text-muted-foreground text-center">
                  Create your first automation rule to streamline your CRM processes
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {automationRules.map(rule => (
                <AutomationRuleCard key={rule.id} rule={rule} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <div className="mb-4">
            <h3 className="text-lg font-medium mb-2">Automation Templates</h3>
            <p className="text-muted-foreground">
              Pre-built automation workflows you can customize for your business
            </p>
          </div>
          <AutomationTemplates />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Automation Analytics</h3>
              <p className="text-muted-foreground">
                Track the performance and impact of your CRM automation rules
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};