import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { 
  Webhook, 
  Plus, 
  Trash2, 
  Edit, 
  Copy, 
  TestTube, 
  Activity,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff
} from "lucide-react";

interface WebhookConfig {
  id: string;
  name: string;
  url: string;
  events: string[];
  status: 'active' | 'inactive' | 'error';
  secret?: string;
  headers?: Record<string, string>;
  retryAttempts: number;
  timeout: number;
  lastTriggered?: string;
  successCount: number;
  errorCount: number;
}

interface WebhookLog {
  id: string;
  webhookId: string;
  timestamp: string;
  event: string;
  status: 'success' | 'failed' | 'retry';
  responseTime: number;
  payload?: any;
  response?: string;
  error?: string;
}

const IntegrationWebhookManager: React.FC = () => {
  const [webhooks, setWebhooks] = useState<WebhookConfig[]>([
    {
      id: '1',
      name: 'Salesforce Lead Sync',
      url: 'https://api.salesforce.com/webhooks/leads',
      events: ['lead.created', 'lead.updated', 'lead.deleted'],
      status: 'active',
      secret: 'sf_webhook_secret_123',
      retryAttempts: 3,
      timeout: 30000,
      lastTriggered: '2 minutes ago',
      successCount: 1247,
      errorCount: 8
    },
    {
      id: '2',
      name: 'DocuSign Status Updates',
      url: 'https://app.docusign.com/api/webhooks/status',
      events: ['document.signed', 'document.declined', 'document.completed'],
      status: 'active',
      secret: 'ds_webhook_secret_456',
      retryAttempts: 5,
      timeout: 20000,
      lastTriggered: '5 minutes ago',
      successCount: 342,
      errorCount: 2
    },
    {
      id: '3',
      name: 'Zapier Automation',
      url: 'https://hooks.zapier.com/hooks/catch/123456/abcdef',
      events: ['data.sync', 'record.updated'],
      status: 'error',
      retryAttempts: 3,
      timeout: 15000,
      lastTriggered: '1 hour ago',
      successCount: 89,
      errorCount: 15
    }
  ]);

  const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>([
    {
      id: '1',
      webhookId: '1',
      timestamp: '2024-08-15 10:30:45',
      event: 'lead.created',
      status: 'success',
      responseTime: 340,
      payload: { leadId: 'L123', name: 'John Doe', email: 'john@example.com' },
      response: '{"status": "success", "id": "sf_lead_456"}'
    },
    {
      id: '2',
      webhookId: '2',
      timestamp: '2024-08-15 10:25:12',
      event: 'document.signed',
      status: 'success',
      responseTime: 520,
      payload: { documentId: 'D789', signerId: 'S123' },
      response: '{"status": "received"}'
    },
    {
      id: '3',
      webhookId: '3',
      timestamp: '2024-08-15 09:15:30',
      event: 'data.sync',
      status: 'failed',
      responseTime: 15000,
      error: 'Connection timeout after 15 seconds'
    }
  ]);

  const [newWebhook, setNewWebhook] = useState<Partial<WebhookConfig>>({
    name: '',
    url: '',
    events: [],
    retryAttempts: 3,
    timeout: 30000,
    status: 'active'
  });

  const [showNewWebhookForm, setShowNewWebhookForm] = useState(false);
  const [selectedWebhook, setSelectedWebhook] = useState<string | null>(null);
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  const availableEvents = [
    'lead.created', 'lead.updated', 'lead.deleted',
    'contact.created', 'contact.updated', 'contact.deleted',
    'document.signed', 'document.declined', 'document.completed',
    'payment.success', 'payment.failed', 'payment.refunded',
    'user.registered', 'user.updated', 'user.deleted',
    'data.sync', 'record.updated', 'record.created',
    'integration.connected', 'integration.disconnected'
  ];

  const addWebhook = () => {
    if (!newWebhook.name || !newWebhook.url || !newWebhook.events?.length) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    const webhook: WebhookConfig = {
      id: Date.now().toString(),
      name: newWebhook.name,
      url: newWebhook.url,
      events: newWebhook.events,
      status: 'active',
      secret: `webhook_${Date.now()}`,
      retryAttempts: newWebhook.retryAttempts || 3,
      timeout: newWebhook.timeout || 30000,
      successCount: 0,
      errorCount: 0
    };

    setWebhooks(prev => [...prev, webhook]);
    setNewWebhook({
      name: '',
      url: '',
      events: [],
      retryAttempts: 3,
      timeout: 30000,
      status: 'active'
    });
    setShowNewWebhookForm(false);
    
    toast({
      title: "Webhook Added",
      description: "New webhook configuration has been saved.",
    });
  };

  const deleteWebhook = (id: string) => {
    setWebhooks(prev => prev.filter(w => w.id !== id));
    setWebhookLogs(prev => prev.filter(l => l.webhookId !== id));
    toast({
      title: "Webhook Deleted",
      description: "Webhook configuration has been removed.",
    });
  };

  const testWebhook = async (webhook: WebhookConfig) => {
    toast({
      title: "Testing Webhook",
      description: `Sending test payload to ${webhook.name}...`,
    });

    // Simulate test
    setTimeout(() => {
      const testLog: WebhookLog = {
        id: Date.now().toString(),
        webhookId: webhook.id,
        timestamp: new Date().toISOString(),
        event: 'test.webhook',
        status: Math.random() > 0.2 ? 'success' : 'failed',
        responseTime: Math.floor(Math.random() * 1000) + 100,
        payload: { test: true, timestamp: new Date().toISOString() },
        response: Math.random() > 0.2 ? '{"status": "ok"}' : undefined,
        error: Math.random() > 0.2 ? undefined : 'Test error message'
      };

      setWebhookLogs(prev => [testLog, ...prev]);
      
      toast({
        title: testLog.status === 'success' ? "Test Successful" : "Test Failed",
        description: testLog.status === 'success' 
          ? `Webhook responded in ${testLog.responseTime}ms`
          : testLog.error,
        variant: testLog.status === 'success' ? 'default' : 'destructive'
      });
    }, 2000);
  };

  const copyWebhookUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast({
      title: "URL Copied",
      description: "Webhook URL has been copied to clipboard.",
    });
  };

  const toggleSecret = (webhookId: string) => {
    setShowSecrets(prev => ({
      ...prev,
      [webhookId]: !prev[webhookId]
    }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-500';
      case 'active': return 'bg-green-500';
      case 'failed': return 'bg-red-500';
      case 'error': return 'bg-red-500';
      case 'retry': return 'bg-yellow-500';
      case 'inactive': return 'bg-gray-400';
      default: return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'retry':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'inactive':
        return <Clock className="h-4 w-4 text-gray-400" />;
      default:
        return <Activity className="h-4 w-4 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Webhook Management</h2>
          <p className="text-muted-foreground">Configure and monitor webhook endpoints</p>
        </div>
        <Button onClick={() => setShowNewWebhookForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Webhook
        </Button>
      </div>

      {/* Webhooks Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Webhooks</p>
                <p className="text-2xl font-bold">{webhooks.length}</p>
              </div>
              <Webhook className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600">
                  {webhooks.filter(w => w.status === 'active').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Requests</p>
                <p className="text-2xl font-bold">
                  {webhooks.reduce((sum, w) => sum + w.successCount + w.errorCount, 0).toLocaleString()}
                </p>
              </div>
              <Activity className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* New Webhook Form */}
      {showNewWebhookForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Webhook</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Webhook Name</Label>
                <Input
                  placeholder="e.g., Salesforce Lead Sync"
                  value={newWebhook.name || ''}
                  onChange={(e) => setNewWebhook(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Webhook URL</Label>
                <Input
                  placeholder="https://api.example.com/webhook"
                  value={newWebhook.url || ''}
                  onChange={(e) => setNewWebhook(prev => ({ ...prev, url: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Events to Subscribe</Label>
              <Select onValueChange={(event) => {
                if (!newWebhook.events?.includes(event)) {
                  setNewWebhook(prev => ({
                    ...prev,
                    events: [...(prev.events || []), event]
                  }));
                }
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select events" />
                </SelectTrigger>
                <SelectContent>
                  {availableEvents.map(event => (
                    <SelectItem key={event} value={event}>{event}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {newWebhook.events && newWebhook.events.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {newWebhook.events.map(event => (
                    <Badge key={event} variant="secondary" className="cursor-pointer" onClick={() => {
                      setNewWebhook(prev => ({
                        ...prev,
                        events: prev.events?.filter(e => e !== event) || []
                      }));
                    }}>
                      {event} ×
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Retry Attempts</Label>
                <Input
                  type="number"
                  min="0"
                  max="10"
                  value={newWebhook.retryAttempts || 3}
                  onChange={(e) => setNewWebhook(prev => ({ 
                    ...prev, 
                    retryAttempts: parseInt(e.target.value) 
                  }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Timeout (ms)</Label>
                <Input
                  type="number"
                  min="1000"
                  max="60000"
                  value={newWebhook.timeout || 30000}
                  onChange={(e) => setNewWebhook(prev => ({ 
                    ...prev, 
                    timeout: parseInt(e.target.value) 
                  }))}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={addWebhook}>Add Webhook</Button>
              <Button variant="outline" onClick={() => setShowNewWebhookForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Webhook List */}
      <Card>
        <CardHeader>
          <CardTitle>Configured Webhooks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {webhooks.map(webhook => (
              <div key={webhook.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{webhook.name}</h3>
                      {getStatusIcon(webhook.status)}
                      <Badge variant={webhook.status === 'active' ? 'default' : 'destructive'}>
                        {webhook.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <span className="font-mono bg-muted px-2 py-1 rounded text-xs">
                        {webhook.url}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyWebhookUrl(webhook.url)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                    {webhook.secret && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <span>Secret: </span>
                        <span className="font-mono bg-muted px-2 py-1 rounded text-xs">
                          {showSecrets[webhook.id] 
                            ? webhook.secret 
                            : '•'.repeat(webhook.secret.length)
                          }
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => toggleSecret(webhook.id)}
                        >
                          {showSecrets[webhook.id] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </Button>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1 mb-2">
                      {webhook.events.map(event => (
                        <Badge key={event} variant="outline" className="text-xs">
                          {event}
                        </Badge>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Success: </span>
                        <span className="text-green-600 font-medium">{webhook.successCount}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Errors: </span>
                        <span className="text-red-600 font-medium">{webhook.errorCount}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Retries: </span>
                        <span>{webhook.retryAttempts}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Last Triggered: </span>
                        <span>{webhook.lastTriggered || 'Never'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => testWebhook(webhook)}
                    >
                      <TestTube className="h-4 w-4 mr-1" />
                      Test
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedWebhook(webhook.id)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => deleteWebhook(webhook.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Webhook Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Webhook Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {webhookLogs.slice(0, 10).map(log => (
              <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getStatusIcon(log.status)}
                  <div>
                    <div className="font-medium">
                      {webhooks.find(w => w.id === log.webhookId)?.name}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {log.event} • {log.timestamp}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div className="text-right">
                    <div className="font-medium">{log.responseTime}ms</div>
                    <div className="text-muted-foreground">
                      {log.status === 'failed' ? log.error : 'Success'}
                    </div>
                  </div>
                  <Badge variant={log.status === 'success' ? 'default' : 'destructive'}>
                    {log.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default IntegrationWebhookManager;