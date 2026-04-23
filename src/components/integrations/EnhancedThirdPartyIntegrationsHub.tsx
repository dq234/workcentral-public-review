import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { 
  Building, 
  FileText, 
  Signature, 
  Zap, 
  Cloud, 
  MessageSquare, 
  Mail, 
  Calendar,
  Database,
  Shield,
  Activity,
  Settings,
  CheckCircle,
  AlertCircle,
  Clock,
  Plus,
  Trash2,
  RefreshCw,
  Key,
  Webhook,
  BarChart3,
  Users,
  CreditCard,
  Bot
} from "lucide-react";
import SalesforceIntegration from './SalesforceIntegration';
import DocuSignIntegration from './DocuSignIntegration';
import ZohoSignIntegration from './ZohoSignIntegration';
import ZapierIntegration from './ZapierIntegration';

interface Integration {
  id: string;
  name: string;
  category: string;
  icon: React.ReactNode;
  status: 'connected' | 'disconnected' | 'error' | 'syncing';
  description: string;
  lastSync?: string;
  syncFrequency?: string;
  apiVersion?: string;
  enabled: boolean;
  webhookUrl?: string;
  authType: 'oauth' | 'api_key' | 'token' | 'basic';
  config?: Record<string, any>;
  metadata?: {
    totalRecords?: number;
    lastError?: string;
    successRate?: number;
    avgResponseTime?: number;
  };
}

const EnhancedThirdPartyIntegrationsHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: 'salesforce',
      name: 'Salesforce CRM',
      category: 'CRM',
      icon: <Building className="h-5 w-5" />,
      status: 'connected',
      description: 'Sync leads, contacts, and opportunities',
      lastSync: '2 minutes ago',
      syncFrequency: 'Every 15 minutes',
      apiVersion: 'v58.0',
      enabled: true,
      authType: 'oauth',
      metadata: {
        totalRecords: 1247,
        successRate: 99.2,
        avgResponseTime: 340
      }
    },
    {
      id: 'docusign',
      name: 'DocuSign',
      category: 'Document Management',
      icon: <FileText className="h-5 w-5" />,
      status: 'connected',
      description: 'Electronic signature workflows',
      lastSync: '5 minutes ago',
      syncFrequency: 'Real-time',
      apiVersion: 'v2.1',
      enabled: true,
      authType: 'oauth',
      metadata: {
        totalRecords: 342,
        successRate: 98.7,
        avgResponseTime: 520
      }
    },
    {
      id: 'zohosign',
      name: 'Zoho Sign',
      category: 'Document Management',
      icon: <Signature className="h-5 w-5" />,
      status: 'disconnected',
      description: 'Document signing and management',
      authType: 'api_key',
      enabled: false
    },
    {
      id: 'zapier',
      name: 'Zapier',
      category: 'Automation',
      icon: <Zap className="h-5 w-5" />,
      status: 'connected',
      description: 'Workflow automation and triggers',
      lastSync: '1 minute ago',
      syncFrequency: 'Real-time',
      enabled: true,
      authType: 'api_key',
      webhookUrl: 'https://hooks.zapier.com/hooks/catch/xxx/yyy',
      metadata: {
        totalRecords: 89,
        successRate: 96.5,
        avgResponseTime: 180
      }
    },
    {
      id: 'slack',
      name: 'Slack',
      category: 'Communication',
      icon: <MessageSquare className="h-5 w-5" />,
      status: 'error',
      description: 'Team communication and notifications',
      authType: 'oauth',
      enabled: true,
      metadata: {
        lastError: 'API rate limit exceeded'
      }
    },
    {
      id: 'mailchimp',
      name: 'Mailchimp',
      category: 'Marketing',
      icon: <Mail className="h-5 w-5" />,
      status: 'connected',
      description: 'Email marketing campaigns',
      lastSync: '10 minutes ago',
      syncFrequency: 'Every 30 minutes',
      enabled: true,
      authType: 'api_key',
      metadata: {
        totalRecords: 5642,
        successRate: 99.8,
        avgResponseTime: 410
      }
    },
    {
      id: 'zoho-bookings',
      name: 'Zoho Bookings',
      category: 'Scheduling',
      icon: <Calendar className="h-5 w-5" />,
      status: 'connected',
      description: 'Meeting scheduling and appointment booking',
      lastSync: '2 minutes ago',
      syncFrequency: 'Real-time',
      enabled: true,
      authType: 'oauth',
      metadata: {
        totalRecords: 198,
        successRate: 99.5,
        avgResponseTime: 280
      }
    },
    {
      id: 'hubspot',
      name: 'HubSpot',
      category: 'CRM',
      icon: <Database className="h-5 w-5" />,
      status: 'syncing',
      description: 'CRM and marketing platform',
      syncFrequency: 'Every 10 minutes',
      enabled: true,
      authType: 'oauth',
      metadata: {
        totalRecords: 3421,
        successRate: 97.1,
        avgResponseTime: 600
      }
    },
    {
      id: 'stripe',
      name: 'Stripe',
      category: 'Payments',
      icon: <CreditCard className="h-5 w-5" />,
      status: 'connected',
      description: 'Payment processing and billing',
      lastSync: '1 minute ago',
      syncFrequency: 'Real-time',
      enabled: true,
      authType: 'api_key',
      metadata: {
        totalRecords: 892,
        successRate: 99.9,
        avgResponseTime: 150
      }
    },
    {
      id: 'openai',
      name: 'OpenAI',
      category: 'AI',
      icon: <Bot className="h-5 w-5" />,
      status: 'connected',
      description: 'AI-powered content generation',
      lastSync: '30 seconds ago',
      syncFrequency: 'On-demand',
      enabled: true,
      authType: 'api_key',
      metadata: {
        totalRecords: 156,
        successRate: 98.2,
        avgResponseTime: 800
      }
    }
  ]);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const categories = [
    { value: 'all', label: 'All Integrations', count: integrations.length },
    { value: 'CRM', label: 'CRM', count: integrations.filter(i => i.category === 'CRM').length },
    { value: 'Document Management', label: 'Documents', count: integrations.filter(i => i.category === 'Document Management').length },
    { value: 'Automation', label: 'Automation', count: integrations.filter(i => i.category === 'Automation').length },
    { value: 'Communication', label: 'Communication', count: integrations.filter(i => i.category === 'Communication').length },
    { value: 'Marketing', label: 'Marketing', count: integrations.filter(i => i.category === 'Marketing').length },
    { value: 'Payments', label: 'Payments', count: integrations.filter(i => i.category === 'Payments').length },
    { value: 'AI', label: 'AI/ML', count: integrations.filter(i => i.category === 'AI').length }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-500';
      case 'disconnected': return 'bg-gray-400';
      case 'error': return 'bg-red-500';
      case 'syncing': return 'bg-blue-500';
      default: return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'disconnected': return <AlertCircle className="h-4 w-4 text-gray-400" />;
      case 'error': return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'syncing': return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
      default: return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const toggleIntegration = (id: string) => {
    setIntegrations(prev => prev.map(integration => 
      integration.id === id 
        ? { ...integration, enabled: !integration.enabled }
        : integration
    ));
    toast({
      title: "Integration Updated",
      description: `Integration ${integrations.find(i => i.id === id)?.enabled ? 'disabled' : 'enabled'} successfully.`,
    });
  };

  const syncIntegration = (id: string) => {
    setIntegrations(prev => prev.map(integration => 
      integration.id === id 
        ? { ...integration, status: 'syncing' as const }
        : integration
    ));
    
    // Simulate sync process
    setTimeout(() => {
      setIntegrations(prev => prev.map(integration => 
        integration.id === id 
          ? { 
              ...integration, 
              status: 'connected' as const,
              lastSync: 'Just now'
            }
          : integration
      ));
      toast({
        title: "Sync Complete",
        description: `${integrations.find(i => i.id === id)?.name} synced successfully.`,
      });
    }, 2000);
  };

  const syncAllIntegrations = () => {
    toast({
      title: "Syncing All Integrations",
      description: "Starting sync process for all connected integrations...",
    });
    
    integrations
      .filter(i => i.status === 'connected' && i.enabled)
      .forEach((integration, index) => {
        setTimeout(() => {
          syncIntegration(integration.id);
        }, index * 500);
      });
  };

  const filteredIntegrations = integrations.filter(integration => {
    const matchesCategory = selectedCategory === 'all' || integration.category === selectedCategory;
    const matchesSearch = integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         integration.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const connectedCount = integrations.filter(i => i.status === 'connected').length;
  const activeCount = integrations.filter(i => i.enabled).length;
  const errorCount = integrations.filter(i => i.status === 'error').length;

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">Third-party Integrations</h1>
          <p className="text-muted-foreground">Connect with external services and platforms</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={syncAllIntegrations} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Sync All
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Integration
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Integrations</p>
                <p className="text-2xl font-bold">{integrations.length}</p>
              </div>
              <Database className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Connected</p>
                <p className="text-2xl font-bold text-green-600">{connectedCount}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-blue-600">{activeCount}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Errors</p>
                <p className="text-2xl font-bold text-red-600">{errorCount}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-2 md:grid-cols-6 max-w-4xl mx-auto">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="salesforce" className="flex items-center gap-2">
            <Building className="h-4 w-4" />
            Salesforce
          </TabsTrigger>
          <TabsTrigger value="docusign" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            DocuSign
          </TabsTrigger>
          <TabsTrigger value="zohosign" className="flex items-center gap-2">
            <Signature className="h-4 w-4" />
            ZohoSign
          </TabsTrigger>
          <TabsTrigger value="zapier" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Zapier
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search integrations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(category => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label} ({category.count})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredIntegrations.map(integration => (
              <Card key={integration.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-muted rounded-lg">
                        {integration.icon}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{integration.name}</CardTitle>
                        <Badge variant="secondary" className="text-xs">
                          {integration.category}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(integration.status)}
                      <Switch
                        checked={integration.enabled}
                        onCheckedChange={() => toggleIntegration(integration.id)}
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{integration.description}</p>
                  
                  {integration.status === 'connected' && integration.metadata && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span>Success Rate</span>
                        <span>{integration.metadata.successRate}%</span>
                      </div>
                      <Progress value={integration.metadata.successRate} className="h-2" />
                      
                      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                        <div>Records: {integration.metadata.totalRecords?.toLocaleString()}</div>
                        <div>Avg: {integration.metadata.avgResponseTime}ms</div>
                      </div>
                    </div>
                  )}

                  {integration.lastSync && (
                    <div className="text-xs text-muted-foreground">
                      Last sync: {integration.lastSync}
                    </div>
                  )}

                  {integration.status === 'error' && integration.metadata?.lastError && (
                    <div className="text-xs text-red-500 bg-red-50 p-2 rounded">
                      {integration.metadata.lastError}
                    </div>
                  )}

                  <div className="flex gap-2">
                    {integration.status === 'connected' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => syncIntegration(integration.id)}
                        className="flex-1"
                      >
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Sync
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="flex-1">
                      <Settings className="h-3 w-3 mr-1" />
                      Configure
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Individual Integration Tabs */}
        <TabsContent value="salesforce" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Salesforce Integration</CardTitle>
            </CardHeader>
            <CardContent>
              <SalesforceIntegration />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="docusign" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>DocuSign Integration</CardTitle>
            </CardHeader>
            <CardContent>
              <DocuSignIntegration />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="zohosign" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>ZohoSign Integration</CardTitle>
            </CardHeader>
            <CardContent>
              <ZohoSignIntegration />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="zapier" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Zapier Integration</CardTitle>
            </CardHeader>
            <CardContent>
              <ZapierIntegration />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Global Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Default Sync Frequency</Label>
                  <Select defaultValue="15">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">Every 5 minutes</SelectItem>
                      <SelectItem value="15">Every 15 minutes</SelectItem>
                      <SelectItem value="30">Every 30 minutes</SelectItem>
                      <SelectItem value="60">Every hour</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>Webhook Base URL</Label>
                  <Input placeholder="https://your-domain.com/webhooks" />
                </div>

                <div className="space-y-2">
                  <Label>API Rate Limit (requests/minute)</Label>
                  <Input type="number" defaultValue="1000" />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch id="auto-retry" defaultChecked />
                  <Label htmlFor="auto-retry">Auto-retry failed requests</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch id="notifications" defaultChecked />
                  <Label htmlFor="notifications">Email notifications for errors</Label>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security & Monitoring</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>API Key Rotation Schedule</Label>
                  <Select defaultValue="90">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">Every 30 days</SelectItem>
                      <SelectItem value="90">Every 90 days</SelectItem>
                      <SelectItem value="365">Annually</SelectItem>
                      <SelectItem value="never">Never</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch id="encryption" defaultChecked />
                  <Label htmlFor="encryption">Encrypt sensitive data</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch id="audit-logs" defaultChecked />
                  <Label htmlFor="audit-logs">Enable audit logging</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch id="monitoring" defaultChecked />
                  <Label htmlFor="monitoring">Real-time monitoring</Label>
                </div>

                <Button className="w-full">
                  <Shield className="h-4 w-4 mr-2" />
                  Run Security Scan
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedThirdPartyIntegrationsHub;