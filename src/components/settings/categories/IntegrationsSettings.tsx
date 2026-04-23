import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  Plug, 
  Key, 
  Globe, 
  Webhook, 
  Database, 
  Mail, 
  Calendar, 
  CreditCard,
  MessageSquare,
  FileText,
  Settings,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
  Clock,
  Zap
} from 'lucide-react';
import { useUnifiedSettings } from '@/hooks/settings/useUnifiedSettings';

interface IntegrationsSettingsProps {
  workspaceId?: string;
}

interface APIKey {
  id: string;
  name: string;
  service: string;
  status: 'active' | 'inactive' | 'expired';
  lastUsed: string;
  permissions: string[];
}

interface Webhook {
  id: string;
  name: string;
  url: string;
  events: string[];
  status: 'active' | 'inactive';
  lastTriggered: string;
}

export const IntegrationsSettings: React.FC<IntegrationsSettingsProps> = ({ workspaceId }) => {
  const { settings, getSetting, updateSetting, isUpdating } = useUnifiedSettings('integrations', workspaceId);
  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({});
  const [newWebhook, setNewWebhook] = useState({ name: '', url: '', events: [] });

  const handleSettingChange = (key: string, value: any) => {
    updateSetting({ settingKey: key, value, scope: 'workspace' });
  };

  const toggleApiKeyVisibility = (keyId: string) => {
    setShowApiKeys(prev => ({ ...prev, [keyId]: !prev[keyId] }));
  };

  // Mock data for demonstration
  const apiKeys: APIKey[] = [
    {
      id: '1',
      name: 'OpenAI API Key',
      service: 'openai',
      status: 'active',
      lastUsed: '2 hours ago',
      permissions: ['read', 'write']
    },
    {
      id: '2',
      name: 'Stripe Payment Key',
      service: 'stripe',
      status: 'active',
      lastUsed: '1 day ago',
      permissions: ['payments', 'webhooks']
    }
  ];

  const webhooks: Webhook[] = [
    {
      id: '1',
      name: 'Payment Notifications',
      url: 'https://api.example.com/webhooks/payments',
      events: ['payment.success', 'payment.failed'],
      status: 'active',
      lastTriggered: '5 minutes ago'
    }
  ];

  const availableIntegrations = [
    { id: 'slack', name: 'Slack', icon: MessageSquare, connected: true },
    { id: 'google-calendar', name: 'Google Calendar', icon: Calendar, connected: false },
    { id: 'stripe', name: 'Stripe', icon: CreditCard, connected: true },
    { id: 'mailchimp', name: 'Mailchimp', icon: Mail, connected: false },
    { id: 'notion', name: 'Notion', icon: FileText, connected: false },
    { id: 'zapier', name: 'Zapier', icon: Zap, connected: false }
  ];

  return (
    <div className="space-y-6">
      {/* Available Integrations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plug className="h-4 w-4" />
            Available Integrations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableIntegrations.map((integration) => {
              const Icon = integration.icon;
              return (
                <div
                  key={integration.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-8 w-8 text-muted-foreground" />
                    <div>
                      <h4 className="font-medium">{integration.name}</h4>
                      <p className="text-xs text-muted-foreground">
                        {integration.connected ? 'Connected' : 'Available'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {integration.connected && (
                      <Badge variant="default" className="text-xs">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Connected
                      </Badge>
                    )}
                    <Button
                      size="sm"
                      variant={integration.connected ? 'outline' : 'default'}
                    >
                      {integration.connected ? 'Configure' : 'Connect'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* API Keys Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Key className="h-4 w-4" />
              API Keys
            </CardTitle>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add API Key
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {apiKeys.map((apiKey) => (
              <div key={apiKey.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    {apiKey.status === 'active' ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-yellow-500" />
                    )}
                    <div>
                      <h4 className="font-medium">{apiKey.name}</h4>
                      <p className="text-xs text-muted-foreground">
                        Last used: {apiKey.lastUsed}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {apiKey.permissions.map((permission) => (
                      <Badge key={permission} variant="secondary" className="text-xs">
                        {permission}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <Input
                      type={showApiKeys[apiKey.id] ? 'text' : 'password'}
                      value="sk-proj-xxxxxxxxxxxxxxxxxx"
                      readOnly
                      className="w-48 text-xs"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => toggleApiKeyVisibility(apiKey.id)}
                    >
                      {showApiKeys[apiKey.id] ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <Button size="sm" variant="outline">
                    Edit
                  </Button>
                  <Button size="sm" variant="outline">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <Separator />

          <div className="space-y-4">
            <h4 className="font-medium">API Configuration</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="api-rate-limit">Rate Limit (requests/minute)</Label>
                <Select
                  value={getSetting('apiRateLimit', '1000')}
                  onValueChange={(value) => handleSettingChange('apiRateLimit', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="100">100/min</SelectItem>
                    <SelectItem value="500">500/min</SelectItem>
                    <SelectItem value="1000">1000/min</SelectItem>
                    <SelectItem value="5000">5000/min</SelectItem>
                    <SelectItem value="unlimited">Unlimited</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="api-timeout">Request Timeout (seconds)</Label>
                <Select
                  value={getSetting('apiTimeout', '30')}
                  onValueChange={(value) => handleSettingChange('apiTimeout', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10 seconds</SelectItem>
                    <SelectItem value="30">30 seconds</SelectItem>
                    <SelectItem value="60">1 minute</SelectItem>
                    <SelectItem value="120">2 minutes</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between col-span-2">
                <div>
                  <Label>API Logging</Label>
                  <p className="text-xs text-muted-foreground">Log all API requests and responses</p>
                </div>
                <Switch
                  checked={getSetting('apiLogging', true)}
                  onCheckedChange={(checked) => handleSettingChange('apiLogging', checked)}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Webhooks */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Webhook className="h-4 w-4" />
              Webhooks
            </CardTitle>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Webhook
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {webhooks.map((webhook) => (
              <div key={webhook.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    {webhook.status === 'active' ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <Clock className="h-4 w-4 text-yellow-500" />
                    )}
                    <div>
                      <h4 className="font-medium">{webhook.name}</h4>
                      <p className="text-xs text-muted-foreground">{webhook.url}</p>
                      <p className="text-xs text-muted-foreground">
                        Last triggered: {webhook.lastTriggered}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {webhook.events.map((event) => (
                      <Badge key={event} variant="secondary" className="text-xs">
                        {event}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline">
                    Test
                  </Button>
                  <Button size="sm" variant="outline">
                    Edit
                  </Button>
                  <Button size="sm" variant="outline">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <Separator />

          <div className="space-y-4">
            <h4 className="font-medium">Webhook Configuration</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="webhook-timeout">Webhook Timeout (seconds)</Label>
                <Select
                  value={getSetting('webhookTimeout', '10')}
                  onValueChange={(value) => handleSettingChange('webhookTimeout', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 seconds</SelectItem>
                    <SelectItem value="10">10 seconds</SelectItem>
                    <SelectItem value="30">30 seconds</SelectItem>
                    <SelectItem value="60">1 minute</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="webhook-retries">Retry Attempts</Label>
                <Select
                  value={getSetting('webhookRetries', '3')}
                  onValueChange={(value) => handleSettingChange('webhookRetries', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">No retries</SelectItem>
                    <SelectItem value="3">3 attempts</SelectItem>
                    <SelectItem value="5">5 attempts</SelectItem>
                    <SelectItem value="10">10 attempts</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between col-span-2">
                <div>
                  <Label>Webhook Signatures</Label>
                  <p className="text-xs text-muted-foreground">Verify webhook authenticity with signatures</p>
                </div>
                <Switch
                  checked={getSetting('webhookSignatures', true)}
                  onCheckedChange={(checked) => handleSettingChange('webhookSignatures', checked)}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* External APIs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            External API Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cors-origins">CORS Allowed Origins</Label>
              <Input
                id="cors-origins"
                placeholder="https://example.com, https://app.example.com"
                value={getSetting('corsOrigins', '')}
                onChange={(e) => handleSettingChange('corsOrigins', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="api-version">API Version</Label>
              <Select
                value={getSetting('apiVersion', 'v1')}
                onValueChange={(value) => handleSettingChange('apiVersion', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="v1">Version 1.0</SelectItem>
                  <SelectItem value="v2">Version 2.0</SelectItem>
                  <SelectItem value="beta">Beta</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>API Documentation</Label>
                <p className="text-xs text-muted-foreground">Enable public API documentation</p>
              </div>
              <Switch
                checked={getSetting('apiDocs', true)}
                onCheckedChange={(checked) => handleSettingChange('apiDocs', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>API Sandbox Mode</Label>
                <p className="text-xs text-muted-foreground">Use sandbox environment for testing</p>
              </div>
              <Switch
                checked={getSetting('apiSandbox', false)}
                onCheckedChange={(checked) => handleSettingChange('apiSandbox', checked)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Database Connections */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Database Integrations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="db-connection-pool">Connection Pool Size</Label>
              <Select
                value={getSetting('dbConnectionPool', '10')}
                onValueChange={(value) => handleSettingChange('dbConnectionPool', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 connections</SelectItem>
                  <SelectItem value="10">10 connections</SelectItem>
                  <SelectItem value="20">20 connections</SelectItem>
                  <SelectItem value="50">50 connections</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="db-timeout">Query Timeout (seconds)</Label>
              <Select
                value={getSetting('dbTimeout', '30')}
                onValueChange={(value) => handleSettingChange('dbTimeout', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10 seconds</SelectItem>
                  <SelectItem value="30">30 seconds</SelectItem>
                  <SelectItem value="60">1 minute</SelectItem>
                  <SelectItem value="300">5 minutes</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Query Logging</Label>
                <p className="text-xs text-muted-foreground">Log database queries for debugging</p>
              </div>
              <Switch
                checked={getSetting('dbLogging', false)}
                onCheckedChange={(checked) => handleSettingChange('dbLogging', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Read-only Replicas</Label>
                <p className="text-xs text-muted-foreground">Use read replicas for better performance</p>
              </div>
              <Switch
                checked={getSetting('dbReadReplicas', true)}
                onCheckedChange={(checked) => handleSettingChange('dbReadReplicas', checked)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Integration Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm">
              <Key className="h-4 w-4 mr-2" />
              Test Connections
            </Button>
            <Button variant="outline" size="sm">
              <Webhook className="h-4 w-4 mr-2" />
              Test Webhooks
            </Button>
            <Button variant="outline" size="sm">
              <FileText className="h-4 w-4 mr-2" />
              Export Configuration
            </Button>
            <Button variant="outline" size="sm">
              <Database className="h-4 w-4 mr-2" />
              Connection Health
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};