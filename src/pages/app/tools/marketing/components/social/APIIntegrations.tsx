import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Link, Settings, CheckCircle, AlertCircle, Plus, Trash2, RefreshCw, Zap } from 'lucide-react';
import { toast } from 'sonner';

interface Integration {
  id: string;
  name: string;
  description: string;
  category: string;
  status: 'connected' | 'disconnected' | 'error';
  icon: string;
  features: string[];
  config?: Record<string, any>;
}

interface Webhook {
  id: string;
  name: string;
  url: string;
  events: string[];
  status: 'active' | 'inactive';
  lastTriggered?: string;
}

const APIIntegrations: React.FC = () => {
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: 'zapier',
      name: 'Zapier',
      description: 'Automate workflows with 3000+ apps',
      category: 'automation',
      status: 'connected',
      icon: '⚡',
      features: ['Trigger workflows', 'Data sync', 'Multi-step automation']
    },
    {
      id: 'slack',
      name: 'Slack',
      description: 'Team notifications and collaboration',
      category: 'communication',
      status: 'connected',
      icon: '💬',
      features: ['Post notifications', 'Team updates', 'Alert management']
    },
    {
      id: 'google-analytics',
      name: 'Google Analytics',
      description: 'Track social media performance',
      category: 'analytics',
      status: 'disconnected',
      icon: '📊',
      features: ['UTM tracking', 'Conversion tracking', 'Audience insights']
    },
    {
      id: 'hubspot',
      name: 'HubSpot',
      description: 'CRM and marketing automation',
      category: 'crm',
      status: 'error',
      icon: '🎯',
      features: ['Lead tracking', 'Contact sync', 'Pipeline automation']
    }
  ]);

  const [webhooks, setWebhooks] = useState<Webhook[]>([
    {
      id: '1',
      name: 'Post Published Webhook',
      url: 'https://api.example.com/webhook/post-published',
      events: ['post.published', 'post.scheduled'],
      status: 'active',
      lastTriggered: '2 hours ago'
    },
    {
      id: '2',
      name: 'Analytics Webhook',
      url: 'https://analytics.example.com/social-data',
      events: ['analytics.daily_report'],
      status: 'active',
      lastTriggered: '1 day ago'
    }
  ]);

  const [newWebhook, setNewWebhook] = useState({
    name: '',
    url: '',
    events: [] as string[]
  });

  const availableEvents = [
    'post.published',
    'post.scheduled',
    'post.failed',
    'analytics.daily_report',
    'analytics.weekly_report',
    'mention.received',
    'team.member_added'
  ];

  const toggleIntegration = (id: string) => {
    setIntegrations(integrations.map(integration => {
      if (integration.id === id) {
        const newStatus = integration.status === 'connected' ? 'disconnected' : 'connected';
        return { ...integration, status: newStatus };
      }
      return integration;
    }));
    toast.success('Integration status updated');
  };

  const createWebhook = () => {
    if (!newWebhook.name || !newWebhook.url || newWebhook.events.length === 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    const webhook: Webhook = {
      id: Date.now().toString(),
      name: newWebhook.name,
      url: newWebhook.url,
      events: newWebhook.events,
      status: 'active'
    };

    setWebhooks([...webhooks, webhook]);
    setNewWebhook({ name: '', url: '', events: [] });
    toast.success('Webhook created successfully');
  };

  const deleteWebhook = (id: string) => {
    setWebhooks(webhooks.filter(w => w.id !== id));
    toast.success('Webhook deleted');
  };

  const toggleWebhook = (id: string) => {
    setWebhooks(webhooks.map(webhook => 
      webhook.id === id 
        ? { ...webhook, status: webhook.status === 'active' ? 'inactive' : 'active' }
        : webhook
    ));
  };

  const testWebhook = (webhook: Webhook) => {
    // Simulate webhook test
    toast.success(`Test payload sent to ${webhook.name}`);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="integrations" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="integrations">Third-Party Integrations</TabsTrigger>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          <TabsTrigger value="api">API Access</TabsTrigger>
        </TabsList>

        <TabsContent value="integrations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Link className="h-5 w-5" />
                Available Integrations
              </CardTitle>
              <CardDescription>
                Connect with third-party tools to enhance your social media workflow
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {integrations.map((integration) => (
                  <Card key={integration.id} className="relative">
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{integration.icon}</span>
                            <div>
                              <h4 className="font-medium">{integration.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                {integration.description}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(integration.status)}
                            <Badge className={getStatusColor(integration.status)}>
                              {integration.status}
                            </Badge>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="text-sm font-medium">Features:</p>
                          <div className="flex flex-wrap gap-1">
                            {integration.features.map((feature, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {feature}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <Switch
                            checked={integration.status === 'connected'}
                            onCheckedChange={() => toggleIntegration(integration.id)}
                          />
                          <Button variant="outline" size="sm">
                            <Settings className="mr-2 h-4 w-4" />
                            Configure
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="webhooks" className="space-y-4">
          {/* Create Webhook */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Create New Webhook
              </CardTitle>
              <CardDescription>
                Set up webhooks to receive real-time notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Webhook Name</label>
                  <Input
                    placeholder="e.g., Analytics Webhook"
                    value={newWebhook.name}
                    onChange={(e) => setNewWebhook({...newWebhook, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Endpoint URL</label>
                  <Input
                    placeholder="https://api.example.com/webhook"
                    value={newWebhook.url}
                    onChange={(e) => setNewWebhook({...newWebhook, url: e.target.value})}
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Events to Subscribe</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {availableEvents.map((event) => (
                    <label key={event} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newWebhook.events.includes(event)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewWebhook({
                              ...newWebhook,
                              events: [...newWebhook.events, event]
                            });
                          } else {
                            setNewWebhook({
                              ...newWebhook,
                              events: newWebhook.events.filter(e => e !== event)
                            });
                          }
                        }}
                        className="rounded"
                      />
                      <span className="text-sm">{event}</span>
                    </label>
                  ))}
                </div>
              </div>

              <Button onClick={createWebhook}>
                <Plus className="mr-2 h-4 w-4" />
                Create Webhook
              </Button>
            </CardContent>
          </Card>

          {/* Existing Webhooks */}
          <Card>
            <CardHeader>
              <CardTitle>Active Webhooks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {webhooks.map((webhook) => (
                  <div key={webhook.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{webhook.name}</h4>
                        <p className="text-sm text-muted-foreground">{webhook.url}</p>
                        {webhook.lastTriggered && (
                          <p className="text-xs text-muted-foreground">
                            Last triggered: {webhook.lastTriggered}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(webhook.status)}
                        <Badge className={getStatusColor(webhook.status)}>
                          {webhook.status}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <div className="flex flex-wrap gap-1">
                        {webhook.events.map((event, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {event}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Switch
                        checked={webhook.status === 'active'}
                        onCheckedChange={() => toggleWebhook(webhook.id)}
                      />
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => testWebhook(webhook)}
                      >
                        <Zap className="mr-2 h-4 w-4" />
                        Test
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => deleteWebhook(webhook.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>API Access</CardTitle>
              <CardDescription>
                Manage API keys and access tokens for programmatic access
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">API Endpoint</h4>
                <code className="text-sm bg-background p-2 rounded block">
                  https://api.yourplatform.com/v1/social
                </code>
              </div>

              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">Rate Limits</h4>
                <ul className="text-sm space-y-1">
                  <li>• 1000 requests per hour for authenticated users</li>
                  <li>• 100 requests per hour for unauthenticated users</li>
                  <li>• Burst limit: 50 requests per minute</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Available Endpoints</h4>
                <div className="space-y-2">
                  {[
                    'POST /posts - Create new social media post',
                    'GET /posts - Retrieve posts',
                    'PUT /posts/{id} - Update existing post',
                    'DELETE /posts/{id} - Delete post',
                    'GET /analytics - Retrieve analytics data',
                    'GET /schedules - Retrieve scheduled posts'
                  ].map((endpoint, index) => (
                    <div key={index} className="p-2 bg-muted rounded text-sm">
                      <code>{endpoint}</code>
                    </div>
                  ))}
                </div>
              </div>

              <Button>
                <RefreshCw className="mr-2 h-4 w-4" />
                Generate New API Key
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default APIIntegrations;
