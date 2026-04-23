import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { useWorkspace } from '@/hooks/useWorkspace';
import { supabase } from '@/integrations/supabase/client';
import { 
  Link, 
  Database, 
  Zap, 
  Users, 
  Calendar, 
  MessageSquare,
  FileText,
  BarChart,
  Settings,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  ArrowRight
} from 'lucide-react';
import { toast } from 'sonner';

interface Integration {
  id: string;
  name: string;
  type: 'visitor_management' | 'calendar' | 'communication' | 'analytics' | 'documents' | 'finance';
  status: 'connected' | 'disconnected' | 'syncing' | 'error';
  lastSync: string;
  dataPoints: number;
  automation: boolean;
  healthScore: number;
  config: any;
}

interface UnifiedProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  sources: string[];
  interactions: number;
  lastActivity: string;
  score: number;
  stage: string;
  value: number;
}

interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  action: string;
  conditions: any[];
  isActive: boolean;
  executionCount: number;
  lastExecuted?: string;
  successRate: number;
}

const AdvancedIntegrationLayer: React.FC = () => {
  const { activeWorkspace } = useWorkspace();
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [unifiedProfiles, setUnifiedProfiles] = useState<UnifiedProfile[]>([]);
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeData();
  }, [activeWorkspace]);

  const initializeData = async () => {
    setIsLoading(true);
    
    // Initialize with mock data for demonstration
    setIntegrations([
      {
        id: '1',
        name: 'Visitor Management System',
        type: 'visitor_management',
        status: 'connected',
        lastSync: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        dataPoints: 1247,
        automation: true,
        healthScore: 95,
        config: { syncInterval: 'real-time', autoLeadCreation: true }
      },
      {
        id: '2',
        name: 'Google Calendar',
        type: 'calendar',
        status: 'connected',
        lastSync: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        dataPoints: 567,
        automation: true,
        healthScore: 88,
        config: { syncMeetings: true, autoScheduling: true }
      },
      {
        id: '3',
        name: 'WhatsApp Business',
        type: 'communication',
        status: 'syncing',
        lastSync: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        dataPoints: 892,
        automation: false,
        healthScore: 72,
        config: { autoResponses: false, leadCapture: true }
      },
      {
        id: '4',
        name: 'Finance System',
        type: 'finance',
        status: 'connected',
        lastSync: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        dataPoints: 334,
        automation: true,
        healthScore: 92,
        config: { invoiceSync: true, paymentTracking: true }
      },
      {
        id: '5',
        name: 'Document Management',
        type: 'documents',
        status: 'error',
        lastSync: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        dataPoints: 156,
        automation: false,
        healthScore: 34,
        config: { autoAttachment: false, contractSync: false }
      },
      {
        id: '6',
        name: 'Analytics Platform',
        type: 'analytics',
        status: 'connected',
        lastSync: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        dataPoints: 2341,
        automation: true,
        healthScore: 97,
        config: { realTimeTracking: true, behaviorAnalysis: true }
      }
    ]);

    setUnifiedProfiles([
      {
        id: '1',
        name: 'Sarah Johnson',
        email: 'sarah.johnson@techcorp.com',
        phone: '+1 (555) 123-4567',
        company: 'TechCorp Inc.',
        sources: ['visitor_management', 'calendar', 'analytics'],
        interactions: 12,
        lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        score: 87,
        stage: 'qualified',
        value: 25000
      },
      {
        id: '2',
        name: 'Michael Chen',
        email: 'michael.chen@startup.io',
        phone: '+1 (555) 987-6543',
        company: 'Startup.io',
        sources: ['visitor_management', 'communication'],
        interactions: 8,
        lastActivity: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        score: 72,
        stage: 'nurturing',
        value: 12000
      },
      {
        id: '3',
        name: 'Emma Williams',
        email: 'emma.williams@enterprise.com',
        phone: '+1 (555) 456-7890',
        company: 'Enterprise Solutions',
        sources: ['calendar', 'finance', 'analytics'],
        interactions: 15,
        lastActivity: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        score: 94,
        stage: 'negotiation',
        value: 45000
      }
    ]);

    setAutomationRules([
      {
        id: '1',
        name: 'Visitor to Lead Conversion',
        trigger: 'visitor_check_in',
        action: 'create_qualified_lead',
        conditions: [
          { field: 'visitor_type', operator: 'equals', value: 'business' },
          { field: 'meeting_duration', operator: 'greater_than', value: 30 }
        ],
        isActive: true,
        executionCount: 127,
        lastExecuted: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        successRate: 94
      },
      {
        id: '2',
        name: 'Meeting Follow-up Automation',
        trigger: 'calendar_meeting_end',
        action: 'send_followup_email',
        conditions: [
          { field: 'meeting_type', operator: 'equals', value: 'sales_demo' },
          { field: 'attendee_count', operator: 'greater_than', value: 1 }
        ],
        isActive: true,
        executionCount: 89,
        lastExecuted: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        successRate: 87
      },
      {
        id: '3',
        name: 'High-Value Deal Alert',
        trigger: 'deal_value_updated',
        action: 'notify_sales_manager',
        conditions: [
          { field: 'deal_value', operator: 'greater_than', value: 50000 },
          { field: 'stage', operator: 'in', value: ['proposal', 'negotiation'] }
        ],
        isActive: true,
        executionCount: 23,
        lastExecuted: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        successRate: 100
      },
      {
        id: '4',
        name: 'Invoice Payment Tracking',
        trigger: 'invoice_payment_received',
        action: 'update_deal_status',
        conditions: [
          { field: 'payment_status', operator: 'equals', value: 'completed' },
          { field: 'deal_stage', operator: 'equals', value: 'closed_won' }
        ],
        isActive: false,
        executionCount: 45,
        lastExecuted: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        successRate: 92
      }
    ]);

    setIsLoading(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'syncing': return <RefreshCw className="h-4 w-4 text-blue-600 animate-spin" />;
      case 'error': return <AlertCircle className="h-4 w-4 text-red-600" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-100 text-green-800';
      case 'syncing': return 'bg-blue-100 text-blue-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'visitor_management': return <Users className="h-5 w-5" />;
      case 'calendar': return <Calendar className="h-5 w-5" />;
      case 'communication': return <MessageSquare className="h-5 w-5" />;
      case 'analytics': return <BarChart className="h-5 w-5" />;
      case 'documents': return <FileText className="h-5 w-5" />;
      case 'finance': return <Database className="h-5 w-5" />;
      default: return <Link className="h-5 w-5" />;
    }
  };

  const toggleAutomation = async (integrationId: string) => {
    setIntegrations(prev => prev.map(integration => 
      integration.id === integrationId 
        ? { ...integration, automation: !integration.automation }
        : integration
    ));
    toast.success('Automation settings updated');
  };

  const toggleAutomationRule = async (ruleId: string) => {
    setAutomationRules(prev => prev.map(rule => 
      rule.id === ruleId 
        ? { ...rule, isActive: !rule.isActive }
        : rule
    ));
    toast.success('Automation rule updated');
  };

  const syncIntegration = async (integrationId: string) => {
    setIntegrations(prev => prev.map(integration => 
      integration.id === integrationId 
        ? { ...integration, status: 'syncing' as const, lastSync: new Date().toISOString() }
        : integration
    ));

    // Simulate sync
    setTimeout(() => {
      setIntegrations(prev => prev.map(integration => 
        integration.id === integrationId 
          ? { ...integration, status: 'connected' as const }
          : integration
      ));
      toast.success('Integration synced successfully');
    }, 2000);
  };

  const getHealthScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Advanced Integration Layer</h2>
          <p className="text-muted-foreground">
            Unified data management and intelligent automation across all systems
          </p>
        </div>
        <Button onClick={() => window.location.reload()}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh All
        </Button>
      </div>

      <Tabs defaultValue="integrations" className="space-y-4">
        <TabsList>
          <TabsTrigger value="integrations">Active Integrations</TabsTrigger>
          <TabsTrigger value="profiles">Unified Profiles</TabsTrigger>
          <TabsTrigger value="automation">Automation Rules</TabsTrigger>
          <TabsTrigger value="analytics">Data Flow Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="integrations" className="space-y-4">
          <div className="grid gap-6">
            {integrations.map((integration) => (
              <Card key={integration.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getTypeIcon(integration.type)}
                      <div>
                        <CardTitle>{integration.name}</CardTitle>
                        <CardDescription>
                          {integration.dataPoints.toLocaleString()} data points synced
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(integration.status)}>
                        {getStatusIcon(integration.status)}
                        {integration.status}
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => syncIntegration(integration.id)}
                        disabled={integration.status === 'syncing'}
                      >
                        <RefreshCw className={`h-4 w-4 ${integration.status === 'syncing' ? 'animate-spin' : ''}`} />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Health Score</span>
                        <span className={`text-sm font-bold ${getHealthScoreColor(integration.healthScore)}`}>
                          {integration.healthScore}%
                        </span>
                      </div>
                      <Progress value={integration.healthScore} className="h-2" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Automation</span>
                        <Switch
                          checked={integration.automation}
                          onCheckedChange={() => toggleAutomation(integration.id)}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {integration.automation ? 'Auto-sync enabled' : 'Manual sync only'}
                      </p>
                    </div>

                    <div>
                      <span className="text-sm font-medium">Last Sync</span>
                      <p className="text-xs text-muted-foreground">
                        {new Date(integration.lastSync).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {integration.status === 'error' && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-center gap-2 text-red-800">
                        <AlertCircle className="h-4 w-4" />
                        <span className="font-medium">Connection Error</span>
                      </div>
                      <p className="text-sm text-red-700 mt-1">
                        Authentication failed. Please check credentials and retry.
                      </p>
                      <Button size="sm" variant="outline" className="mt-2">
                        Reconfigure
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="profiles" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Unified Customer Profiles</CardTitle>
              <CardDescription>
                Consolidated view of customers across all touchpoints
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {unifiedProfiles.map((profile) => (
                  <div key={profile.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-semibold">{profile.name}</h4>
                        <p className="text-sm text-muted-foreground">{profile.email}</p>
                        {profile.company && (
                          <p className="text-sm text-muted-foreground">{profile.company}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <Badge variant="secondary" className="mb-1">
                          Score: {profile.score}
                        </Badge>
                        <p className="text-sm font-medium">${profile.value.toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Sources:</span>
                        <div className="flex gap-1 mt-1">
                          {profile.sources.map((source, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {source.replace('_', ' ')}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="font-medium">Interactions:</span>
                        <p className="text-muted-foreground">{profile.interactions} total</p>
                      </div>

                      <div>
                        <span className="font-medium">Stage:</span>
                        <p className="text-muted-foreground capitalize">{profile.stage}</p>
                      </div>

                      <div>
                        <span className="font-medium">Last Activity:</span>
                        <p className="text-muted-foreground">
                          {new Date(profile.lastActivity).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end mt-3">
                      <Button size="sm" variant="outline">
                        View Full Profile
                        <ArrowRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="automation" className="space-y-4">
          <div className="grid gap-4">
            {automationRules.map((rule) => (
              <Card key={rule.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Zap className="h-5 w-5 text-blue-600" />
                        {rule.name}
                      </CardTitle>
                      <CardDescription>
                        {rule.trigger} → {rule.action}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={rule.isActive ? "default" : "secondary"}>
                        {rule.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                      <Switch
                        checked={rule.isActive}
                        onCheckedChange={() => toggleAutomationRule(rule.id)}
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-4 gap-4">
                    <div>
                      <span className="text-sm font-medium">Executions</span>
                      <p className="text-2xl font-bold">{rule.executionCount}</p>
                    </div>

                    <div>
                      <span className="text-sm font-medium">Success Rate</span>
                      <p className="text-2xl font-bold text-green-600">{rule.successRate}%</p>
                    </div>

                    <div>
                      <span className="text-sm font-medium">Conditions</span>
                      <p className="text-sm text-muted-foreground">{rule.conditions.length} rules</p>
                    </div>

                    <div>
                      <span className="text-sm font-medium">Last Executed</span>
                      <p className="text-sm text-muted-foreground">
                        {rule.lastExecuted 
                          ? new Date(rule.lastExecuted).toLocaleString()
                          : 'Never'
                        }
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <h5 className="font-medium mb-2">Conditions</h5>
                    <div className="space-y-1">
                      {rule.conditions.map((condition, index) => (
                        <div key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {condition.field}
                          </Badge>
                          <span>{condition.operator}</span>
                          <code className="bg-muted px-1 rounded text-xs">
                            {Array.isArray(condition.value) 
                              ? condition.value.join(', ') 
                              : condition.value
                            }
                          </code>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Data Flow Metrics</CardTitle>
                <CardDescription>
                  Real-time data synchronization statistics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Total Data Points</span>
                    <span className="font-bold">
                      {integrations.reduce((sum, i) => sum + i.dataPoints, 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Active Integrations</span>
                    <span className="font-bold">
                      {integrations.filter(i => i.status === 'connected').length}/{integrations.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Automation Success Rate</span>
                    <span className="font-bold text-green-600">
                      {Math.round(automationRules.reduce((sum, r) => sum + r.successRate, 0) / automationRules.length)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Average Health Score</span>
                    <span className="font-bold">
                      {Math.round(integrations.reduce((sum, i) => sum + i.healthScore, 0) / integrations.length)}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Integration Health</CardTitle>
                <CardDescription>
                  Status overview of all connected systems
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {integrations.map((integration) => (
                    <div key={integration.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getTypeIcon(integration.type)}
                        <span className="text-sm">{integration.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress 
                          value={integration.healthScore} 
                          className="w-16 h-2" 
                        />
                        <span className={`text-sm font-medium ${getHealthScoreColor(integration.healthScore)}`}>
                          {integration.healthScore}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdvancedIntegrationLayer;