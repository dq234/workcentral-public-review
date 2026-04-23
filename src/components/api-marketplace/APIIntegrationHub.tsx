// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Zap,
  Plug,
  Settings,
  Code,
  GitBranch,
  Database,
  Cloud,
  Shield,
  Monitor,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowRight,
  Plus,
  Play,
  Pause,
  Trash2,
  Edit,
  ExternalLink,
  RefreshCw,
  Download,
  Upload,
  Copy,
  Eye,
  BarChart3,
  Users,
  Globe,
  Terminal,
  Webhook,
  Calendar,
  FileText,
  Target
} from 'lucide-react';
import { APIMarketplaceService, Integration, IntegrationTemplate, WebhookEvent } from '@/lib/api-marketplace';
import { useLanguage } from '@/lib/i18n';
import { formatPrice } from '@/lib/currency';

interface APIIntegrationHubProps {
  userId: string;
  userRole: 'developer' | 'admin';
  className?: string;
}

export function APIIntegrationHub({ userId, userRole, className = '' }: APIIntegrationHubProps) {
  const { t } = useLanguage();
  
  const [activeTab, setActiveTab] = useState('integrations');
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [templates, setTemplates] = useState<IntegrationTemplate[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookEvent[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Integration creation state
  const [showCreateIntegration, setShowCreateIntegration] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<IntegrationTemplate | null>(null);
  const [newIntegration, setNewIntegration] = useState({
    name: '',
    description: '',
    sourceAPI: '',
    targetAPI: '',
    mappingConfig: '',
    triggerType: 'webhook' as 'webhook' | 'scheduled' | 'manual',
    scheduleConfig: '',
    transformations: [] as string[]
  });
  
  // Webhook management
  const [showWebhookConfig, setShowWebhookConfig] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);

  useEffect(() => {
    loadIntegrationData();
  }, [userId]);

  const loadIntegrationData = async () => {
    setIsLoading(true);
    try {
      const [integrationsResult, templatesResult, webhooksResult, analyticsResult] = await Promise.all([
        APIMarketplaceService.getUserIntegrations(userId),
        APIMarketplaceService.getIntegrationTemplates(),
        APIMarketplaceService.getWebhookEvents(userId),
        APIMarketplaceService.getIntegrationAnalytics(userId)
      ]);

      setIntegrations(integrationsResult);
      setTemplates(templatesResult);
      setWebhooks(webhooksResult);
      setAnalytics(analyticsResult);
    } catch (error) {
      console.error('Failed to load integration data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateIntegration = async () => {
    try {
      const integration = await APIMarketplaceService.createIntegration(userId, newIntegration);
      setIntegrations([...integrations, integration]);
      setShowCreateIntegration(false);
      setNewIntegration({
        name: '', description: '', sourceAPI: '', targetAPI: '',
        mappingConfig: '', triggerType: 'webhook', scheduleConfig: '', transformations: []
      });
    } catch (error) {
      console.error('Failed to create integration:', error);
    }
  };

  const handleToggleIntegration = async (integrationId: string, enabled: boolean) => {
    try {
      await APIMarketplaceService.toggleIntegration(integrationId, enabled);
      setIntegrations(integrations.map(i => 
        i.id === integrationId ? { ...i, enabled } : i
      ));
    } catch (error) {
      console.error('Failed to toggle integration:', error);
    }
  };

  const handleTestIntegration = async (integrationId: string) => {
    try {
      const result = await APIMarketplaceService.testIntegration(integrationId);
      console.log('Integration test result:', result);
    } catch (error) {
      console.error('Integration test failed:', error);
    }
  };

  const getIntegrationStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'inactive': return 'bg-gray-500';
      case 'error': return 'bg-red-500';
      case 'pending': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getTemplateIcon = (category: string) => {
    const icons = {
      data_sync: <Database className="w-5 h-5" />,
      workflow: <GitBranch className="w-5 h-5" />,
      notification: <Zap className="w-5 h-5" />,
      analytics: <BarChart3 className="w-5 h-5" />,
      crm: <Users className="w-5 h-5" />,
      ecommerce: <Globe className="w-5 h-5" />,
      custom: <Code className="w-5 h-5" />
    };
    return icons[category as keyof typeof icons] || <Plug className="w-5 h-5" />;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading integration hub...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full max-w-7xl space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Plug className="w-8 h-8" />
            Integration Hub
          </h1>
          <p className="text-muted-foreground mt-1">
            Connect, automate, and manage API integrations seamlessly
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Documentation
          </Button>
          <Button className="flex items-center gap-2" onClick={() => setShowCreateIntegration(true)}>
            <Plus className="w-4 h-4" />
            New Integration
          </Button>
        </div>
      </div>

      {/* Analytics Overview */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Plug className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{analytics.totalIntegrations || '0'}</p>
                  <p className="text-sm text-muted-foreground">Total Integrations</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{analytics.activeIntegrations || '0'}</p>
                  <p className="text-sm text-muted-foreground">Active</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Zap className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{analytics.totalExecutions?.toLocaleString() || '0'}</p>
                  <p className="text-sm text-muted-foreground">Executions</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{analytics.errorRate || '0.2'}%</p>
                  <p className="text-sm text-muted-foreground">Error Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="integrations">My Integrations</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* My Integrations Tab */}
        <TabsContent value="integrations" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">My Integrations</h2>
            <Button onClick={() => setShowCreateIntegration(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Integration
            </Button>
          </div>

          <div className="space-y-4">
            {integrations.map((integration) => (
              <Card key={integration.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary/10 rounded-lg">
                          <Plug className="w-6 h-6 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <h3 className="font-semibold text-lg">{integration.name}</h3>
                            <Badge className={`text-white ${getIntegrationStatusColor(integration.status)}`}>
                              {integration.status}
                            </Badge>
                            <div className="flex items-center gap-1">
                              <div className={`w-2 h-2 rounded-full ${integration.enabled ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                              <span className="text-sm text-muted-foreground">
                                {integration.enabled ? 'Enabled' : 'Disabled'}
                              </span>
                            </div>
                          </div>
                          <p className="text-muted-foreground">{integration.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 text-sm">
                          <div className="p-1 bg-blue-100 rounded">
                            <Database className="w-3 h-3 text-blue-600" />
                          </div>
                          <span>{integration.sourceAPI}</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-muted-foreground" />
                        <div className="flex items-center gap-2 text-sm">
                          <div className="p-1 bg-green-100 rounded">
                            <Target className="w-3 h-3 text-green-600" />
                          </div>
                          <span>{integration.targetAPI}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span>Last run: {integration.lastRun ? new Date(integration.lastRun).toLocaleString() : 'Never'}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Executions: {integration.executions?.toLocaleString() || '0'}</span>
                        <span>Success rate: {integration.successRate || '100'}%</span>
                        <span>Trigger: {integration.triggerType}</span>
                        {integration.scheduleConfig && (
                          <span>Schedule: {integration.scheduleConfig}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 ml-6">
                      <Button
                        variant={integration.enabled ? "outline" : "default"}
                        size="sm"
                        onClick={() => handleToggleIntegration(integration.id, !integration.enabled)}
                      >
                        {integration.enabled ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleTestIntegration(integration.id)}
                      >
                        <RefreshCw className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedIntegration(integration);
                          setShowWebhookConfig(true);
                        }}
                      >
                        <Settings className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Integration Templates</h2>
            <div className="flex gap-2">
              <Select defaultValue="all">
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="data_sync">Data Sync</SelectItem>
                  <SelectItem value="workflow">Workflow</SelectItem>
                  <SelectItem value="notification">Notifications</SelectItem>
                  <SelectItem value="analytics">Analytics</SelectItem>
                  <SelectItem value="crm">CRM</SelectItem>
                  <SelectItem value="ecommerce">E-commerce</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <Card key={template.id} className="hover:shadow-lg transition-all duration-200 cursor-pointer">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        {getTemplateIcon(template.category)}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{template.name}</h3>
                        <p className="text-sm text-muted-foreground">{template.category}</p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        v{template.version}
                      </Badge>
                    </div>

                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {template.description}
                    </p>

                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">Connects:</span>
                      <Badge variant="outline" className="text-xs">{template.sourceType}</Badge>
                      <ArrowRight className="w-3 h-3" />
                      <Badge variant="outline" className="text-xs">{template.targetType}</Badge>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span>{template.usageCount || 0} uses</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 fill-current text-yellow-500" />
                        <span>{template.rating || '5.0'}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => {
                          setSelectedTemplate(template);
                          setNewIntegration({
                            ...newIntegration,
                            name: template.name,
                            description: template.description,
                            sourceAPI: template.sourceType,
                            targetAPI: template.targetType
                          });
                          setShowCreateIntegration(true);
                        }}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Preview
                      </Button>
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => {
                          setSelectedTemplate(template);
                          setShowCreateIntegration(true);
                        }}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Use Template
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Webhooks Tab */}
        <TabsContent value="webhooks" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Webhook Events</h2>
            <Button variant="outline" className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Refresh Events
            </Button>
          </div>

          <div className="space-y-4">
            {webhooks.map((webhook) => (
              <Card key={webhook.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${
                          webhook.status === 'success' ? 'bg-green-500' :
                          webhook.status === 'failed' ? 'bg-red-500' :
                          'bg-yellow-500'
                        }`}></div>
                        <Webhook className="w-5 h-5 text-muted-foreground" />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium">{webhook.integrationName}</h4>
                          <Badge variant="outline" className="text-xs">{webhook.eventType}</Badge>
                          <Badge className={`text-white text-xs ${
                            webhook.status === 'success' ? 'bg-green-500' :
                            webhook.status === 'failed' ? 'bg-red-500' :
                            'bg-yellow-500'
                          }`}>
                            {webhook.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {new Date(webhook.timestamp).toLocaleString()}
                        </p>
                      </div>

                      <div className="text-right text-sm text-muted-foreground">
                        <div>Response: {webhook.responseTime}ms</div>
                        <div>Payload: {webhook.payloadSize || 'N/A'}</div>
                      </div>
                    </div>

                    <Button variant="ghost" size="sm">
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Integration Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Performance metrics chart will be rendered here
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Execution History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Execution timeline will be rendered here
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Error Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Error breakdown chart will be rendered here
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resource Usage</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Resource usage metrics will be rendered here
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Integration Modal */}
      <Dialog open={showCreateIntegration} onOpenChange={setShowCreateIntegration}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Integration</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Integration Name</label>
                <Input
                  value={newIntegration.name}
                  onChange={(e) => setNewIntegration({ ...newIntegration, name: e.target.value })}
                  placeholder="My Integration"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Trigger Type</label>
                <Select 
                  value={newIntegration.triggerType} 
                  onValueChange={(value: any) => setNewIntegration({ ...newIntegration, triggerType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="webhook">Webhook</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="manual">Manual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={newIntegration.description}
                onChange={(e) => setNewIntegration({ ...newIntegration, description: e.target.value })}
                placeholder="Brief description of your integration"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Source API</label>
                <Select 
                  value={newIntegration.sourceAPI}
                  onValueChange={(value) => setNewIntegration({ ...newIntegration, sourceAPI: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select source API" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="workspace">Workspace API</SelectItem>
                    <SelectItem value="business">Business Setup API</SelectItem>
                    <SelectItem value="finance">Finance API</SelectItem>
                    <SelectItem value="community">Community API</SelectItem>
                    <SelectItem value="analytics">Analytics API</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Target API</label>
                <Select 
                  value={newIntegration.targetAPI}
                  onValueChange={(value) => setNewIntegration({ ...newIntegration, targetAPI: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select target API" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="salesforce">Salesforce CRM</SelectItem>
                    <SelectItem value="hubspot">HubSpot</SelectItem>
                    <SelectItem value="slack">Slack</SelectItem>
                    <SelectItem value="zapier">Zapier</SelectItem>
                    <SelectItem value="custom">Custom Webhook</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {newIntegration.triggerType === 'scheduled' && (
              <div>
                <label className="text-sm font-medium">Schedule Configuration</label>
                <Input
                  value={newIntegration.scheduleConfig}
                  onChange={(e) => setNewIntegration({ ...newIntegration, scheduleConfig: e.target.value })}
                  placeholder="0 0 * * * (cron expression)"
                />
              </div>
            )}

            <div>
              <label className="text-sm font-medium">Data Mapping Configuration</label>
              <Textarea
                value={newIntegration.mappingConfig}
                onChange={(e) => setNewIntegration({ ...newIntegration, mappingConfig: e.target.value })}
                placeholder="JSON mapping configuration..."
                rows={4}
                className="font-mono text-sm"
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowCreateIntegration(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleCreateIntegration} className="flex-1" disabled={!newIntegration.name}>
                Create Integration
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Webhook Configuration Modal */}
      <Dialog open={showWebhookConfig} onOpenChange={setShowWebhookConfig}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Webhook Configuration</DialogTitle>
          </DialogHeader>
          
          {selectedIntegration && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Integration</label>
                <Input value={selectedIntegration.name} disabled />
              </div>

              <div>
                <label className="text-sm font-medium">Webhook URL</label>
                <div className="flex gap-2">
                  <Input 
                    value={`https://api.workcentral.io/webhooks/${selectedIntegration.id}`}
                    disabled
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigator.clipboard.writeText(`https://api.workcentral.io/webhooks/${selectedIntegration.id}`)}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Authentication</label>
                <Select defaultValue="api-key">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="api-key">API Key</SelectItem>
                    <SelectItem value="bearer">Bearer Token</SelectItem>
                    <SelectItem value="basic">Basic Auth</SelectItem>
                    <SelectItem value="none">None</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Event Types</label>
                <div className="space-y-2 mt-2">
                  {['create', 'update', 'delete', 'status_change'].map((event) => (
                    <label key={event} className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">{event.replace('_', ' ')}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowWebhookConfig(false)} className="flex-1">
                  Close
                </Button>
                <Button className="flex-1">
                  Save Configuration
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default APIIntegrationHub;