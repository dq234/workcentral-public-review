import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { 
  Settings, 
  Plus, 
  Activity, 
  Webhook,
  Key,
  Monitor,
  Zap,
  AlertTriangle,
  CheckCircle,
  Clock,
  ExternalLink,
  Search,
  Filter,
  Download,
  Upload,
  Globe,
  Shield,
  Database,
  Cloud,
  RefreshCw,
  BarChart,
  TrendingUp,
  TrendingDown,
  Edit,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Play,
  Pause,
  RotateCcw,
  Code,
  Layers,
  Network,
  Timer,
  AlertCircle,
  Gauge
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Helmet } from 'react-helmet-async';

interface ThirdPartyService {
  id: string;
  name: string;
  category: 'payment' | 'communication' | 'analytics' | 'storage' | 'crm' | 'authentication' | 'ai' | 'monitoring';
  status: 'connected' | 'disconnected' | 'error' | 'configuring';
  health: 'healthy' | 'warning' | 'critical';
  lastSync: string;
  apiCalls: number;
  errorRate: number;
  responseTime: number;
  icon: React.ReactNode;
  webhooks: number;
  rateLimit: {
    current: number;
    limit: number;
    window: string;
  };
}

interface WebhookEndpoint {
  id: string;
  name: string;
  url: string;
  service: string;
  events: string[];
  status: 'active' | 'paused' | 'failed';
  lastTriggered: string;
  successRate: number;
  totalCalls: number;
}

interface APIConnection {
  id: string;
  name: string;
  type: 'rest' | 'graphql' | 'webhook' | 'websocket';
  baseUrl: string;
  authentication: 'api_key' | 'oauth' | 'basic' | 'bearer';
  status: 'active' | 'inactive' | 'testing';
  version: string;
  documentation: string;
  uptime: number;
}

const AdvancedAPIIntegrationsHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<ThirdPartyService | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [realTimeMetrics, setRealTimeMetrics] = useState<Record<string, any>>({});

  const [services, setServices] = useState<ThirdPartyService[]>([
    {
      id: 'stripe',
      name: 'Stripe Payments',
      category: 'payment',
      status: 'connected',
      health: 'healthy',
      lastSync: '2 minutes ago',
      apiCalls: 1250,
      errorRate: 0.5,
      responseTime: 120,
      icon: <Globe className="h-5 w-5" />,
      webhooks: 5,
      rateLimit: { current: 850, limit: 1000, window: 'hour' }
    },
    {
      id: 'openai',
      name: 'OpenAI GPT',
      category: 'ai',
      status: 'connected',
      health: 'warning',
      lastSync: '5 minutes ago',
      apiCalls: 450,
      errorRate: 2.1,
      responseTime: 2500,
      icon: <Zap className="h-5 w-5" />,
      webhooks: 0,
      rateLimit: { current: 45, limit: 60, window: 'minute' }
    },
    {
      id: 'aws-s3',
      name: 'AWS S3 Storage',
      category: 'storage',
      status: 'connected',
      health: 'healthy',
      lastSync: '1 minute ago',
      apiCalls: 2840,
      errorRate: 0.1,
      responseTime: 85,
      icon: <Cloud className="h-5 w-5" />,
      webhooks: 3,
      rateLimit: { current: 2840, limit: 5000, window: 'hour' }
    },
    {
      id: 'salesforce',
      name: 'Salesforce CRM',
      category: 'crm',
      status: 'error',
      health: 'critical',
      lastSync: '2 hours ago',
      apiCalls: 120,
      errorRate: 15.2,
      responseTime: 5200,
      icon: <Database className="h-5 w-5" />,
      webhooks: 2,
      rateLimit: { current: 120, limit: 200, window: 'hour' }
    },
    {
      id: 'twilio',
      name: 'Twilio SMS',
      category: 'communication',
      status: 'connected',
      health: 'healthy',
      lastSync: '30 seconds ago',
      apiCalls: 89,
      errorRate: 0.8,
      responseTime: 320,
      icon: <Globe className="h-5 w-5" />,
      webhooks: 1,
      rateLimit: { current: 89, limit: 100, window: 'hour' }
    }
  ]);

  const [webhookEndpoints, setWebhookEndpoints] = useState<WebhookEndpoint[]>([
    {
      id: 'wh_1',
      name: 'Payment Success Handler',
      url: 'https://api.ourapp.com/webhooks/payment-success',
      service: 'Stripe',
      events: ['payment.succeeded', 'payment.failed'],
      status: 'active',
      lastTriggered: '2 minutes ago',
      successRate: 99.8,
      totalCalls: 1250
    },
    {
      id: 'wh_2',
      name: 'CRM Contact Sync',
      url: 'https://api.ourapp.com/webhooks/crm-sync',
      service: 'Salesforce',
      events: ['contact.created', 'contact.updated'],
      status: 'failed',
      lastTriggered: '2 hours ago',
      successRate: 85.2,
      totalCalls: 89
    },
    {
      id: 'wh_3',
      name: 'File Upload Notification',
      url: 'https://api.ourapp.com/webhooks/file-upload',
      service: 'AWS S3',
      events: ['object.created', 'object.deleted'],
      status: 'active',
      lastTriggered: '1 minute ago',
      successRate: 99.9,
      totalCalls: 2840
    }
  ]);

  const [apiConnections, setApiConnections] = useState<APIConnection[]>([
    {
      id: 'api_1',
      name: 'Core REST API',
      type: 'rest',
      baseUrl: 'https://api.ourapp.com/v1',
      authentication: 'api_key',
      status: 'active',
      version: 'v1.2.5',
      documentation: 'https://docs.ourapp.com/api',
      uptime: 99.9
    },
    {
      id: 'api_2',
      name: 'GraphQL API',
      type: 'graphql',
      baseUrl: 'https://api.ourapp.com/graphql',
      authentication: 'oauth',
      status: 'active',
      version: 'v2.1.0',
      documentation: 'https://docs.ourapp.com/graphql',
      uptime: 98.7
    },
    {
      id: 'api_3',
      name: 'Webhook Receiver',
      type: 'webhook',
      baseUrl: 'https://webhooks.ourapp.com',
      authentication: 'bearer',
      status: 'testing',
      version: 'v1.0.0',
      documentation: 'https://docs.ourapp.com/webhooks',
      uptime: 100
    }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'disconnected':
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      case 'error':
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'configuring':
      case 'testing':
        return 'bg-yellow-100 text-yellow-800';
      case 'paused':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getHealthIcon = (health: string) => {
    switch (health) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'critical':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const handleServiceToggle = (serviceId: string) => {
    setServices(prev => prev.map(service => 
      service.id === serviceId 
        ? { ...service, status: service.status === 'connected' ? 'disconnected' : 'connected' }
        : service
    ));
    toast.success('Service status updated');
  };

  const handleWebhookToggle = (webhookId: string) => {
    setWebhookEndpoints(prev => prev.map(webhook => 
      webhook.id === webhookId 
        ? { ...webhook, status: webhook.status === 'active' ? 'paused' : 'active' }
        : webhook
    ));
    toast.success('Webhook status updated');
  };

  const filteredServices = services.filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const connectedServices = services.filter(s => s.status === 'connected').length;
  const totalApiCalls = services.reduce((sum, service) => sum + service.apiCalls, 0);
  const avgResponseTime = services.reduce((sum, service) => sum + service.responseTime, 0) / services.length;
  const activeWebhooks = webhookEndpoints.filter(w => w.status === 'active').length;

  // Static metrics - awaiting real integration data
  useEffect(() => {
    setRealTimeMetrics({
      totalRequests: 0,
      errorRate: 0,
      avgResponseTime: 0
    });
  }, []);

  const handleAddIntegration = async (integrationData: any) => {
    setIsLoading(true);
    try {
      // Mock adding integration
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success('Integration added successfully');
      setIsAddDialogOpen(false);
      // In real implementation, refresh the integrations list
    } catch (error) {
      console.error('Error adding integration:', error);
      toast.error('Failed to add integration');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestConnection = async (serviceId: string) => {
    setIsLoading(true);
    try {
      // Mock connection test
      await new Promise(resolve => setTimeout(resolve, 1500));
      const success = Math.random() > 0.2; // 80% success rate
      
      toast.success(`Connection test ${success ? 'successful' : 'failed'}`);
    } catch (error) {
      console.error('Error testing connection:', error);
      toast.error('Connection test failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <Helmet>
        <title>API Integrations | Super Admin Dashboard</title>
        <meta name="description" content="Advanced API integrations management with real-time monitoring and analytics" />
      </Helmet>
      
      <div className="space-y-8 p-8">
        {/* Enhanced Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              API Integrations Hub
            </h1>
            <p className="text-lg text-muted-foreground">
              Enterprise-grade API management with real-time monitoring, advanced analytics, and automated optimization
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Export Analytics
            </Button>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70">
                  <Plus className="h-4 w-4" />
                  Add Integration
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Add New Integration</DialogTitle>
                  <DialogDescription>
                    Connect a new third-party service or API endpoint
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Service Name</label>
                    <Input placeholder="e.g., Slack, Stripe, OpenAI" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Category</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="payment">Payment</SelectItem>
                        <SelectItem value="communication">Communication</SelectItem>
                        <SelectItem value="analytics">Analytics</SelectItem>
                        <SelectItem value="storage">Storage</SelectItem>
                        <SelectItem value="ai">AI/ML</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">API Endpoint</label>
                    <Input placeholder="https://api.service.com/v1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">API Key</label>
                    <Input type="password" placeholder="Enter API key" />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={() => handleAddIntegration({})}>
                      Add Integration
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Enhanced Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-900/20 dark:to-green-800/10 border-green-200/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-green-700 dark:text-green-300">Connected Services</p>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-3xl font-bold text-green-900 dark:text-green-100">{connectedServices}</span>
                    <span className="text-sm text-green-600 dark:text-green-400">/{services.length}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="h-3 w-3 text-green-600" />
                    <span className="text-xs text-green-600">+2 this week</span>
                  </div>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-800/30 rounded-full">
                  <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-800/10 border-blue-200/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-blue-700 dark:text-blue-300">API Calls Today</p>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-3xl font-bold text-blue-900 dark:text-blue-100">{totalApiCalls.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Activity className="h-3 w-3 text-blue-600" />
                    <span className="text-xs text-blue-600">+12% from yesterday</span>
                  </div>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-800/30 rounded-full">
                  <BarChart className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-900/20 dark:to-purple-800/10 border-purple-200/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-purple-700 dark:text-purple-300">Avg Response Time</p>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-3xl font-bold text-purple-900 dark:text-purple-100">{Math.round(avgResponseTime)}</span>
                    <span className="text-sm text-purple-600 dark:text-purple-400">ms</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <TrendingDown className="h-3 w-3 text-purple-600" />
                    <span className="text-xs text-purple-600">-8ms improved</span>
                  </div>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-800/30 rounded-full">
                  <Gauge className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100/50 dark:from-orange-900/20 dark:to-orange-800/10 border-orange-200/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-orange-700 dark:text-orange-300">Active Webhooks</p>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-3xl font-bold text-orange-900 dark:text-orange-100">{activeWebhooks}</span>
                    <span className="text-sm text-orange-600 dark:text-orange-400">/{webhookEndpoints.length}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Webhook className="h-3 w-3 text-orange-600" />
                    <span className="text-xs text-orange-600">99.8% success rate</span>
                  </div>
                </div>
                <div className="p-3 bg-orange-100 dark:bg-orange-800/30 rounded-full">
                  <Network className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          <TabsTrigger value="apis">API Endpoints</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Service Health Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Service Health Status</CardTitle>
                <CardDescription>Real-time health monitoring of connected services</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {services.slice(0, 5).map(service => (
                    <div key={service.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {service.icon}
                        <div>
                          <p className="font-medium">{service.name}</p>
                          <p className="text-sm text-muted-foreground">{service.apiCalls} calls today</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getHealthIcon(service.health)}
                        <Badge className={getStatusColor(service.status)}>
                          {service.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Webhook Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Webhook Activity</CardTitle>
                <CardDescription>Latest webhook triggers and responses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {webhookEndpoints.slice(0, 5).map(webhook => (
                    <div key={webhook.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{webhook.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {webhook.service} • {webhook.lastTriggered}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm">{webhook.successRate}%</span>
                        <Badge className={getStatusColor(webhook.status)}>
                          {webhook.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="services" className="space-y-6">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border rounded-md px-3 py-2"
            >
              <option value="all">All Categories</option>
              <option value="payment">Payment</option>
              <option value="communication">Communication</option>
              <option value="analytics">Analytics</option>
              <option value="storage">Storage</option>
              <option value="crm">CRM</option>
              <option value="ai">AI/ML</option>
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredServices.map(service => (
              <Card key={service.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {service.icon}
                      <div>
                        <CardTitle className="text-lg">{service.name}</CardTitle>
                        <Badge className={getStatusColor(service.status)}>
                          {service.status}
                        </Badge>
                      </div>
                    </div>
                    <Switch
                      checked={service.status === 'connected'}
                      onCheckedChange={() => handleServiceToggle(service.id)}
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">API Calls</p>
                        <p className="font-semibold">{service.apiCalls.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Error Rate</p>
                        <p className="font-semibold">{service.errorRate}%</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Response Time</p>
                        <p className="font-semibold">{service.responseTime}ms</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Rate Limit</p>
                        <p className="font-semibold">{service.rateLimit.current}/{service.rateLimit.limit}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-sm text-muted-foreground">Last sync: {service.lastSync}</span>
                      <Button size="sm" variant="outline">
                        <Settings className="h-3 w-3 mr-1" />
                        Configure
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="webhooks" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Webhook Endpoints</h3>
              <p className="text-sm text-muted-foreground">Manage incoming webhook configurations</p>
            </div>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Webhook
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {webhookEndpoints.map(webhook => (
              <Card key={webhook.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <Webhook className="h-5 w-5" />
                        <h4 className="font-semibold">{webhook.name}</h4>
                        <Badge className={getStatusColor(webhook.status)}>
                          {webhook.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{webhook.url}</p>
                      <div className="flex items-center space-x-4 text-sm">
                        <span>Service: {webhook.service}</span>
                        <span>Success Rate: {webhook.successRate}%</span>
                        <span>Total Calls: {webhook.totalCalls.toLocaleString()}</span>
                        <span>Last Triggered: {webhook.lastTriggered}</span>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {webhook.events.map(event => (
                          <Badge key={event} variant="outline" className="text-xs">
                            {event}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={webhook.status === 'active'}
                        onCheckedChange={() => handleWebhookToggle(webhook.id)}
                      />
                      <Button size="sm" variant="outline">
                        <Monitor className="h-3 w-3 mr-1" />
                        Test
                      </Button>
                      <Button size="sm" variant="outline">
                        <Settings className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="apis" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">API Endpoints</h3>
              <p className="text-sm text-muted-foreground">Manage your API endpoints and documentation</p>
            </div>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add API
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {apiConnections.map(api => (
              <Card key={api.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{api.name}</CardTitle>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge variant="outline">{api.type.toUpperCase()}</Badge>
                        <Badge variant="outline">{api.version}</Badge>
                        <Badge className={getStatusColor(api.status)}>
                          {api.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Base URL</p>
                      <p className="font-mono text-sm">{api.baseUrl}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Authentication</p>
                        <p className="font-semibold capitalize">{api.authentication.replace('_', ' ')}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Uptime</p>
                        <p className="font-semibold">{api.uptime}%</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <Button size="sm" variant="outline">
                        <ExternalLink className="h-3 w-3 mr-1" />
                        Documentation
                      </Button>
                      <Button size="sm" variant="outline">
                        <Monitor className="h-3 w-3 mr-1" />
                        Test
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Real-time Monitoring</CardTitle>
                <CardDescription>Live API performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Monitor className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Advanced Monitoring</h3>
                  <p className="text-muted-foreground">
                    Real-time API monitoring, performance analytics, and alerting system.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Integration Health</CardTitle>
                <CardDescription>Service availability and performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {services.map(service => (
                    <div key={service.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {service.icon}
                        <span className="font-medium">{service.name}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getHealthIcon(service.health)}
                        <span className="text-sm">{service.responseTime}ms</span>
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
    </div>
  );
};

export default AdvancedAPIIntegrationsHub;