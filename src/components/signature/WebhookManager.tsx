import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Webhook, 
  Send, 
  CheckCircle, 
  AlertCircle,
  Settings,
  Copy,
  RefreshCw,
  Plus,
  Trash2,
  Eye,
  Clock,
  Activity
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface WebhookEndpoint {
  id: string;
  name: string;
  url: string;
  events: string[];
  secret?: string;
  is_active: boolean;
  retry_config: any;
  headers: any;
  last_triggered?: string;
  success_count: number;
  failure_count: number;
  created_at: string;
}

interface WebhookDelivery {
  id: string;
  webhook_endpoint_id: string;
  event_type: string;
  payload: any;
  status: 'pending' | 'success' | 'failed' | 'retrying';
  response_status?: number;
  response_body?: string;
  attempt_count: number;
  delivered_at?: string;
  created_at: string;
}

const AVAILABLE_EVENTS = [
  { id: 'document.created', label: 'Document Created', description: 'When a new document is created' },
  { id: 'document.sent', label: 'Document Sent', description: 'When a document is sent for signature' },
  { id: 'document.viewed', label: 'Document Viewed', description: 'When a document is viewed by a signer' },
  { id: 'document.signed', label: 'Document Signed', description: 'When a document is signed by a participant' },
  { id: 'document.completed', label: 'Document Completed', description: 'When all signatures are collected' },
  { id: 'document.declined', label: 'Document Declined', description: 'When a signer declines to sign' },
  { id: 'document.expired', label: 'Document Expired', description: 'When a document expires' },
  { id: 'signer.reminded', label: 'Signer Reminded', description: 'When a reminder is sent to a signer' }
];

const WebhookManager: React.FC = () => {
  const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([]);
  const [deliveries, setDeliveries] = useState<WebhookDelivery[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showDeliveriesDialog, setShowDeliveriesDialog] = useState(false);
  const [selectedWebhook, setSelectedWebhook] = useState<string>('');
  const [formData, setFormData] = useState<any>({
    name: '',
    url: '',
    events: [],
    secret: '',
    headers: '{}',
    retry_config: '{"max_retries": 3, "retry_delay": 1000}'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadWebhooks();
  }, []);

  const loadWebhooks = async () => {
    try {
      const { data, error } = await supabase
        .from('webhook_endpoints')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWebhooks(data || []);
    } catch (error) {
      console.error('Error loading webhooks:', error);
      toast.error('Failed to load webhooks');
    } finally {
      setLoading(false);
    }
  };

  const loadDeliveries = async (webhookId: string) => {
    try {
      const { data, error } = await supabase
        .from('webhook_deliveries')
        .select('*')
        .eq('webhook_endpoint_id', webhookId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setDeliveries((data || []).map(delivery => ({
        ...delivery,
        status: delivery.status as 'pending' | 'failed' | 'success' | 'retrying'
      })));
      setSelectedWebhook(webhookId);
      setShowDeliveriesDialog(true);
    } catch (error) {
      console.error('Error loading deliveries:', error);
      toast.error('Failed to load webhook deliveries');
    }
  };

  const handleAddWebhook = async () => {
    if (!formData.name || !formData.url || formData.events.length === 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSaving(true);
    try {
      let headers = {};
      let retryConfig = {};

      try {
        headers = JSON.parse(formData.headers || '{}');
        retryConfig = JSON.parse(formData.retry_config || '{"max_retries": 3, "retry_delay": 1000}');
      } catch (e) {
        toast.error('Invalid JSON format in headers or retry config');
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('webhook_endpoints')
        .insert([{
          name: formData.name,
          url: formData.url,
          events: formData.events,
          secret: formData.secret || null,
          headers,
          retry_config: retryConfig,
          user_id: user.id,
          is_active: true
        }]);

      if (error) throw error;

      toast.success('Webhook endpoint added successfully');
      setShowAddDialog(false);
      setFormData({
        name: '',
        url: '',
        events: [],
        secret: '',
        headers: '{}',
        retry_config: '{"max_retries": 3, "retry_delay": 1000}'
      });
      loadWebhooks();
    } catch (error) {
      console.error('Error adding webhook:', error);
      toast.error('Failed to add webhook endpoint');
    } finally {
      setSaving(false);
    }
  };

  const testWebhook = async (webhookId: string) => {
    try {
      const { error } = await supabase.functions.invoke('test-webhook', {
        body: { webhookId }
      });

      if (error) throw error;

      toast.success('Test webhook sent successfully');
    } catch (error) {
      console.error('Error testing webhook:', error);
      toast.error('Failed to send test webhook');
    }
  };

  const toggleWebhook = async (webhookId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('webhook_endpoints')
        .update({ is_active: isActive })
        .eq('id', webhookId);

      if (error) throw error;

      toast.success(`Webhook ${isActive ? 'enabled' : 'disabled'}`);
      loadWebhooks();
    } catch (error) {
      console.error('Error toggling webhook:', error);
      toast.error('Failed to update webhook');
    }
  };

  const deleteWebhook = async (webhookId: string) => {
    try {
      const { error } = await supabase
        .from('webhook_endpoints')
        .delete()
        .eq('id', webhookId);

      if (error) throw error;

      toast.success('Webhook endpoint removed');
      loadWebhooks();
    } catch (error) {
      console.error('Error deleting webhook:', error);
      toast.error('Failed to remove webhook');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-500/10 text-green-700 border-green-200';
      case 'failed': return 'bg-red-500/10 text-red-700 border-red-200';
      case 'pending': return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'retrying': return 'bg-blue-500/10 text-blue-700 border-blue-200';
      default: return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="h-4 w-4" />;
      case 'failed': return <AlertCircle className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'retrying': return <RefreshCw className="h-4 w-4 animate-spin" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Webhook className="h-5 w-5" />
            Webhook Management
          </h3>
          <p className="text-sm text-muted-foreground">
            Configure webhooks to receive real-time notifications about signature events
          </p>
        </div>
        
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Webhook
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Add Webhook Endpoint</DialogTitle>
              <DialogDescription>
                Configure a webhook endpoint to receive signature events
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="webhook-name">Name *</Label>
                <Input
                  id="webhook-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="My App Webhook"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="webhook-url">Endpoint URL *</Label>
                <Input
                  id="webhook-url"
                  type="url"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  placeholder="https://myapp.com/webhooks/signature"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Events *</Label>
                <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto">
                  {AVAILABLE_EVENTS.map((event) => (
                    <div key={event.id} className="flex items-start space-x-2">
                      <Checkbox
                        id={event.id}
                        checked={formData.events.includes(event.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setFormData({ ...formData, events: [...formData.events, event.id] });
                          } else {
                            setFormData({ ...formData, events: formData.events.filter((e: string) => e !== event.id) });
                          }
                        }}
                      />
                      <div className="space-y-1">
                        <label htmlFor={event.id} className="text-sm font-medium cursor-pointer">
                          {event.label}
                        </label>
                        <p className="text-xs text-muted-foreground">{event.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="webhook-secret">Secret (Optional)</Label>
                <Input
                  id="webhook-secret"
                  type="password"
                  value={formData.secret}
                  onChange={(e) => setFormData({ ...formData, secret: e.target.value })}
                  placeholder="Used to verify webhook authenticity"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="webhook-headers">Custom Headers (JSON)</Label>
                <Textarea
                  id="webhook-headers"
                  value={formData.headers}
                  onChange={(e) => setFormData({ ...formData, headers: e.target.value })}
                  placeholder='{"Authorization": "Bearer token", "Content-Type": "application/json"}'
                  rows={3}
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddWebhook} disabled={saving}>
                {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Add Webhook'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Webhook Cards */}
      <div className="space-y-4">
        {webhooks.map((webhook) => (
          <Card key={webhook.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Webhook className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">{webhook.name}</CardTitle>
                  <p className="text-sm text-muted-foreground font-mono">{webhook.url}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Switch
                  checked={webhook.is_active}
                  onCheckedChange={(checked) => toggleWebhook(webhook.id, checked)}
                />
                <Badge 
                  variant="outline" 
                  className={webhook.is_active ? 'text-green-700 border-green-200' : 'text-gray-700 border-gray-200'}
                >
                  {webhook.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-4">
                {/* Events */}
                <div>
                  <div className="text-sm font-medium mb-2">Events ({webhook.events.length})</div>
                  <div className="flex flex-wrap gap-1">
                    {webhook.events.slice(0, 3).map((event) => (
                      <Badge key={event} variant="outline" className="text-xs">
                        {AVAILABLE_EVENTS.find(e => e.id === event)?.label || event}
                      </Badge>
                    ))}
                    {webhook.events.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{webhook.events.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>
                
                {/* Statistics */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-green-600">{webhook.success_count}</div>
                    <div className="text-xs text-muted-foreground">Success</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold text-red-600">{webhook.failure_count}</div>
                    <div className="text-xs text-muted-foreground">Failed</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold">{webhook.success_count + webhook.failure_count}</div>
                    <div className="text-xs text-muted-foreground">Total</div>
                  </div>
                </div>
                
                {webhook.last_triggered && (
                  <div className="text-sm text-muted-foreground">
                    Last triggered: {new Date(webhook.last_triggered).toLocaleString()}
                  </div>
                )}
                
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => testWebhook(webhook.id)}
                  >
                    <Send className="h-4 w-4 mr-1" />
                    Test
                  </Button>
                  
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => loadDeliveries(webhook.id)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Deliveries
                  </Button>
                  
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => copyToClipboard(webhook.url)}
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    Copy URL
                  </Button>
                  
                  <Button size="sm" variant="outline">
                    <Settings className="h-4 w-4" />
                  </Button>
                  
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => deleteWebhook(webhook.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {webhooks.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Webhook className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Webhook Endpoints</h3>
            <p className="text-muted-foreground mb-4">
              Set up webhook endpoints to receive real-time notifications when documents are signed
            </p>
            <Button onClick={() => setShowAddDialog(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Your First Webhook
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Deliveries Dialog */}
      <Dialog open={showDeliveriesDialog} onOpenChange={setShowDeliveriesDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Webhook Deliveries</DialogTitle>
            <DialogDescription>
              Recent webhook delivery attempts and their status
            </DialogDescription>
          </DialogHeader>
          
          <div className="max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Response</TableHead>
                  <TableHead>Attempts</TableHead>
                  <TableHead>Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {deliveries.map((delivery) => (
                  <TableRow key={delivery.id}>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {delivery.event_type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusColor(delivery.status)}>
                        {getStatusIcon(delivery.status)}
                        {delivery.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {delivery.response_status ? (
                        <span className={delivery.response_status >= 200 && delivery.response_status < 300 ? 'text-green-600' : 'text-red-600'}>
                          {delivery.response_status}
                        </span>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell>{delivery.attempt_count}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(delivery.created_at).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          <DialogFooter>
            <Button onClick={() => setShowDeliveriesDialog(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WebhookManager;