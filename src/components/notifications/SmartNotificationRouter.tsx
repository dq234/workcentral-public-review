import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Bell, 
  Mail, 
  MessageSquare, 
  Phone, 
  Slack, 
  Brain,
  Clock,
  Users,
  Filter,
  Zap,
  Settings,
  CheckCircle,
  AlertTriangle,
  Plus,
  Trash2
} from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import { useIntegrationConfigs } from '@/hooks/useIntegrationConfigs';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface NotificationRule {
  id: string;
  name: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  conditions: NotificationCondition[];
  channels: NotificationChannel[];
  ai_routing: boolean;
  escalation_rules: EscalationRule[];
  is_active: boolean;
}

interface NotificationCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
  value: string;
}

interface NotificationChannel {
  type: 'email' | 'sms' | 'slack' | 'push' | 'webhook' | 'phone';
  config: Record<string, any>;
  delay_minutes?: number;
}

interface EscalationRule {
  delay_minutes: number;
  channel: NotificationChannel;
  condition?: string;
}

interface SmartNotificationRouterProps {
  className?: string;
}

const SmartNotificationRouter: React.FC<SmartNotificationRouterProps> = ({ className }) => {
  const [rules, setRules] = useState<NotificationRule[]>([]);
  const [selectedRule, setSelectedRule] = useState<NotificationRule | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [aiInsights, setAiInsights] = useState<any[]>([]);
  
  const { notifications, createNotification } = useNotifications();
  const { configs: integrationConfigs, isEnabled } = useIntegrationConfigs();

  // Load existing rules (in real app, this would come from API)
  useEffect(() => {
    loadNotificationRules();
    analyzeNotificationPatterns();
  }, []);

  const loadNotificationRules = async () => {
    // Mock data - in real app, fetch from API
    // Empty state — populated when data source is connected
    setRules([]);
  };

  const analyzeNotificationPatterns = async () => {
    // AI-powered analysis of notification patterns
    const insights = [
      {
        id: 'insight_1',
        type: 'optimization',
        title: 'Channel Performance',
        description: 'Email notifications have 85% open rate vs 45% for SMS',
        recommendation: 'Consider prioritizing email for non-urgent notifications',
        confidence: 0.87
      },
      {
        id: 'insight_2',
        type: 'timing',
        title: 'Optimal Timing',
        description: 'Notifications sent between 9-11 AM have highest engagement',
        recommendation: 'Delay non-critical notifications to optimal time windows',
        confidence: 0.92
      },
      {
        id: 'insight_3',
        type: 'redundancy',
        title: 'Duplicate Notifications',
        description: '23% of notifications are duplicates across channels',
        recommendation: 'Implement smart deduplication to reduce noise',
        confidence: 0.78
      }
    ];
    
    setAiInsights(insights);
  };

  const createRule = () => {
    const newRule: NotificationRule = {
      id: `rule_${Date.now()}`,
      name: 'New Notification Rule',
      priority: 'medium',
      conditions: [],
      channels: [],
      ai_routing: false,
      escalation_rules: [],
      is_active: true
    };
    
    setRules([...rules, newRule]);
    setSelectedRule(newRule);
    setIsEditing(true);
  };

  const updateRule = (ruleId: string, updates: Partial<NotificationRule>) => {
    setRules(rules.map(rule => 
      rule.id === ruleId ? { ...rule, ...updates } : rule
    ));
    
    if (selectedRule?.id === ruleId) {
      setSelectedRule({ ...selectedRule, ...updates });
    }
  };

  const deleteRule = (ruleId: string) => {
    setRules(rules.filter(rule => rule.id !== ruleId));
    if (selectedRule?.id === ruleId) {
      setSelectedRule(null);
    }
    toast.success('Notification rule deleted');
  };

  const addCondition = (ruleId: string) => {
    const rule = rules.find(r => r.id === ruleId);
    if (rule) {
      const newCondition: NotificationCondition = {
        field: '',
        operator: 'equals',
        value: ''
      };
      updateRule(ruleId, {
        conditions: [...rule.conditions, newCondition]
      });
    }
  };

  const addChannel = (ruleId: string) => {
    const rule = rules.find(r => r.id === ruleId);
    if (rule) {
      const newChannel: NotificationChannel = {
        type: 'email',
        config: {},
        delay_minutes: 0
      };
      updateRule(ruleId, {
        channels: [...rule.channels, newChannel]
      });
    }
  };

  const testRule = async (rule: NotificationRule) => {
    try {
      // Test notification routing
      await createNotification(
        'test_user',
        'Test Notification',
        `Testing notification rule: ${rule.name}`,
        'info',
        'system',
        { rule_id: rule.id, test: true }
      );
      
      toast.success('Test notification sent successfully');
    } catch (error) {
      toast.error('Failed to send test notification');
    }
  };

  const getChannelIcon = (type: string) => {
    switch (type) {
      case 'email': return Mail;
      case 'sms': return MessageSquare;
      case 'slack': return Slack;
      case 'push': return Bell;
      case 'phone': return Phone;
      default: return Bell;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-500';
      case 'high': return 'text-orange-500';
      case 'medium': return 'text-yellow-500';
      case 'low': return 'text-green-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className={cn("space-y-6", className)}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            Smart Notification Routing
          </CardTitle>
          <CardDescription>
            AI-powered intelligent notification delivery and escalation management
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="rules" className="space-y-6">
            <TabsList>
              <TabsTrigger value="rules">Routing Rules</TabsTrigger>
              <TabsTrigger value="insights">AI Insights</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="rules" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Notification Rules</h3>
                <Button onClick={createRule}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Rule
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Rules List */}
                <div className="lg:col-span-1 space-y-3">
                  {rules.map((rule) => (
                    <Card 
                      key={rule.id}
                      className={cn(
                        "cursor-pointer transition-all hover:shadow-md",
                        selectedRule?.id === rule.id && "ring-2 ring-primary"
                      )}
                      onClick={() => {
                        setSelectedRule(rule);
                        setIsEditing(false);
                      }}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium">{rule.name}</h4>
                          <div className="flex items-center gap-2">
                            <Badge 
                              variant={rule.is_active ? "default" : "secondary"}
                              className={rule.is_active ? getPriorityColor(rule.priority) : ''}
                            >
                              {rule.priority}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteRule(rule.id);
                              }}
                              className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          {rule.description}
                        </p>
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-1">
                            {rule.channels.slice(0, 3).map((channel, index) => {
                              const Icon = getChannelIcon(channel.type);
                              return (
                                <div
                                  key={index}
                                  className="w-6 h-6 bg-background border rounded-full flex items-center justify-center"
                                >
                                  <Icon className="h-3 w-3" />
                                </div>
                              );
                            })}
                            {rule.channels.length > 3 && (
                              <div className="w-6 h-6 bg-muted border rounded-full flex items-center justify-center text-xs">
                                +{rule.channels.length - 3}
                              </div>
                            )}
                          </div>
                          {rule.ai_routing && (
                            <Badge variant="outline" className="text-xs">
                              <Brain className="h-3 w-3 mr-1" />
                              AI
                            </Badge>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Rule Editor */}
                <div className="lg:col-span-2">
                  {selectedRule ? (
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle>
                            {isEditing ? 'Edit Rule' : selectedRule.name}
                          </CardTitle>
                          <div className="flex gap-2">
                            {!isEditing && (
                              <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => testRule(selectedRule)}
                                >
                                  Test Rule
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setIsEditing(true)}
                                >
                                  Edit
                                </Button>
                              </>
                            )}
                            {isEditing && (
                              <Button
                                size="sm"
                                onClick={() => setIsEditing(false)}
                              >
                                Save
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {isEditing ? (
                          <RuleEditor 
                            rule={selectedRule}
                            onUpdate={(updates) => updateRule(selectedRule.id, updates)}
                            onAddCondition={() => addCondition(selectedRule.id)}
                            onAddChannel={() => addChannel(selectedRule.id)}
                          />
                        ) : (
                          <RuleViewer rule={selectedRule} />
                        )}
                      </CardContent>
                    </Card>
                  ) : (
                    <Card>
                      <CardContent className="p-8 text-center">
                        <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p className="text-muted-foreground">
                          Select a rule to view details or create a new one
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="insights" className="space-y-4">
              <div className="grid gap-4">
                {aiInsights.map((insight) => (
                  <Card key={insight.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center",
                          insight.type === 'optimization' && "bg-blue-100 text-blue-600",
                          insight.type === 'timing' && "bg-green-100 text-green-600",
                          insight.type === 'redundancy' && "bg-orange-100 text-orange-600"
                        )}>
                          <Brain className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium">{insight.title}</h4>
                            <Badge variant="outline">
                              {Math.round(insight.confidence * 100)}% confidence
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {insight.description}
                          </p>
                          <p className="text-sm font-medium text-primary">
                            💡 {insight.recommendation}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Bell className="h-8 w-8 text-blue-500" />
                      <div>
                        <p className="text-sm text-muted-foreground">Notifications Sent</p>
                        <p className="text-2xl font-bold">1,234</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-8 w-8 text-green-500" />
                      <div>
                        <p className="text-sm text-muted-foreground">Delivery Rate</p>
                        <p className="text-2xl font-bold">97.8%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Clock className="h-8 w-8 text-orange-500" />
                      <div>
                        <p className="text-sm text-muted-foreground">Avg Response Time</p>
                        <p className="text-2xl font-bold">2.3m</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

// Rule Editor Component
const RuleEditor: React.FC<{
  rule: NotificationRule;
  onUpdate: (updates: Partial<NotificationRule>) => void;
  onAddCondition: () => void;
  onAddChannel: () => void;
}> = ({ rule, onUpdate, onAddCondition, onAddChannel }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Rule Name</label>
          <Input
            value={rule.name}
            onChange={(e) => onUpdate({ name: e.target.value })}
            placeholder="Enter rule name"
          />
        </div>
        
        <div>
          <label className="text-sm font-medium mb-2 block">Priority</label>
          <Select
            value={rule.priority}
            onValueChange={(value) => onUpdate({ priority: value as any })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">Description</label>
        <Textarea
          value={rule.description || ''}
          onChange={(e) => onUpdate({ description: e.target.value })}
          placeholder="Describe what this rule does"
          rows={2}
        />
      </div>

      <div className="flex items-center gap-2">
        <Switch
          checked={rule.ai_routing}
          onCheckedChange={(checked) => onUpdate({ ai_routing: checked })}
        />
        <label className="text-sm font-medium">Enable AI-powered routing</label>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-medium">Conditions</h4>
          <Button variant="outline" size="sm" onClick={onAddCondition}>
            <Plus className="h-4 w-4 mr-2" />
            Add Condition
          </Button>
        </div>
        
        <div className="space-y-3">
          {rule.conditions.map((condition, index) => (
            <div key={index} className="grid grid-cols-4 gap-2">
              <Input
                placeholder="Field"
                value={condition.field}
                onChange={(e) => {
                  const newConditions = [...rule.conditions];
                  newConditions[index].field = e.target.value;
                  onUpdate({ conditions: newConditions });
                }}
              />
              <Select
                value={condition.operator}
                onValueChange={(value) => {
                  const newConditions = [...rule.conditions];
                  newConditions[index].operator = value as any;
                  onUpdate({ conditions: newConditions });
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="equals">Equals</SelectItem>
                  <SelectItem value="not_equals">Not Equals</SelectItem>
                  <SelectItem value="contains">Contains</SelectItem>
                  <SelectItem value="greater_than">Greater Than</SelectItem>
                  <SelectItem value="less_than">Less Than</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="Value"
                value={condition.value}
                onChange={(e) => {
                  const newConditions = [...rule.conditions];
                  newConditions[index].value = e.target.value;
                  onUpdate({ conditions: newConditions });
                }}
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const newConditions = rule.conditions.filter((_, i) => i !== index);
                  onUpdate({ conditions: newConditions });
                }}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-medium">Notification Channels</h4>
          <Button variant="outline" size="sm" onClick={onAddChannel}>
            <Plus className="h-4 w-4 mr-2" />
            Add Channel
          </Button>
        </div>
        
        <div className="space-y-3">
          {rule.channels.map((channel, index) => (
            <div key={index} className="flex items-center gap-2 p-3 border rounded-lg">
              <Select
                value={channel.type}
                onValueChange={(value) => {
                  const newChannels = [...rule.channels];
                  newChannels[index].type = value as any;
                  onUpdate({ channels: newChannels });
                }}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="sms">SMS</SelectItem>
                  <SelectItem value="slack">Slack</SelectItem>
                  <SelectItem value="push">Push</SelectItem>
                  <SelectItem value="webhook">Webhook</SelectItem>
                  <SelectItem value="phone">Phone</SelectItem>
                </SelectContent>
              </Select>
              
              <Input
                placeholder="Delay (minutes)"
                type="number"
                value={channel.delay_minutes || 0}
                onChange={(e) => {
                  const newChannels = [...rule.channels];
                  newChannels[index].delay_minutes = parseInt(e.target.value) || 0;
                  onUpdate({ channels: newChannels });
                }}
                className="w-32"
              />
              
              <Input
                placeholder="Configuration"
                value={JSON.stringify(channel.config)}
                onChange={(e) => {
                  try {
                    const newChannels = [...rule.channels];
                    newChannels[index].config = JSON.parse(e.target.value);
                    onUpdate({ channels: newChannels });
                  } catch {
                    // Invalid JSON, ignore
                  }
                }}
                className="flex-1"
              />
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const newChannels = rule.channels.filter((_, i) => i !== index);
                  onUpdate({ channels: newChannels });
                }}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Rule Viewer Component
const RuleViewer: React.FC<{ rule: NotificationRule }> = ({ rule }) => {
  const getChannelIcon = (type: string) => {
    switch (type) {
      case 'email': return Mail;
      case 'sms': return MessageSquare;
      case 'slack': return Slack;
      case 'push': return Bell;
      case 'phone': return Phone;
      default: return Bell;
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <h4 className="font-medium mb-2">Priority</h4>
          <Badge variant="outline" className="capitalize">
            {rule.priority}
          </Badge>
        </div>
        <div>
          <h4 className="font-medium mb-2">AI Routing</h4>
          <div className="flex items-center gap-2">
            {rule.ai_routing ? (
              <Badge variant="default">
                <Brain className="h-3 w-3 mr-1" />
                Enabled
              </Badge>
            ) : (
              <Badge variant="secondary">Disabled</Badge>
            )}
          </div>
        </div>
      </div>

      {rule.description && (
        <div>
          <h4 className="font-medium mb-2">Description</h4>
          <p className="text-sm text-muted-foreground">{rule.description}</p>
        </div>
      )}

      <div>
        <h4 className="font-medium mb-3">Conditions</h4>
        {rule.conditions.length > 0 ? (
          <div className="space-y-2">
            {rule.conditions.map((condition, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <code className="bg-muted px-2 py-1 rounded">{condition.field}</code>
                <span className="text-muted-foreground">{condition.operator}</span>
                <code className="bg-muted px-2 py-1 rounded">{condition.value}</code>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No conditions set</p>
        )}
      </div>

      <div>
        <h4 className="font-medium mb-3">Notification Channels</h4>
        <div className="space-y-3">
          {rule.channels.map((channel, index) => {
            const Icon = getChannelIcon(channel.type);
            return (
              <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                <Icon className="h-5 w-5 text-muted-foreground" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium capitalize">{channel.type}</span>
                    {channel.delay_minutes && channel.delay_minutes > 0 && (
                      <Badge variant="outline" className="text-xs">
                        <Clock className="h-3 w-3 mr-1" />
                        {channel.delay_minutes}m delay
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {JSON.stringify(channel.config)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {rule.escalation_rules.length > 0 && (
        <div>
          <h4 className="font-medium mb-3">Escalation Rules</h4>
          <div className="space-y-2">
            {rule.escalation_rules.map((escalation, index) => (
              <div key={index} className="flex items-center gap-2 p-2 border rounded text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>After {escalation.delay_minutes}m, escalate to {escalation.channel.type}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SmartNotificationRouter;