import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { 
  Webhook, 
  Plus, 
  Trash2, 
  Play, 
  Pause, 
  RotateCcw,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';

interface WebhookEndpoint {
  id: string;
  name: string;
  url: string;
  events: string[];
  is_active: boolean;
  created_at: string;
  user_id: string;
  failure_count?: number;
  last_triggered?: string;
}

interface WebhookDelivery {
  id: string;
  webhook_endpoint_id: string;
  event_type: string;
  payload: any;
  status: string;
  response_status?: number;
  response_body?: string;
  attempt_count: number;
  created_at: string;
  delivered_at?: string;
  next_retry?: string;
}

const AVAILABLE_EVENTS = [
  'user.enrolled',
  'user.completed_lesson',
  'user.completed_course',
  'user.failed_assessment',
  'user.passed_assessment',
  'course.published',
  'workshop.scheduled',
  'certificate.generated'
];

export const ZapierWebhooks: React.FC = () => {
  const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([]);
  const [deliveries, setDeliveries] = useState<WebhookDelivery[]>([]);
  const [loading, setLoading] = useState(false);
  const [newWebhook, setNewWebhook] = useState({
    name: '',
    url: '',
    events: [] as string[]
  });

  useEffect(() => {
    fetchWebhooks();
    fetchDeliveries();
  }, []);

  const fetchWebhooks = async () => {
    try {
      const { data, error } = await supabase
        .from('webhook_endpoints')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWebhooks(data || []);
    } catch (error) {
      console.error('Error fetching webhooks:', error);
      toast.error('Failed to load webhooks');
    }
  };

  const fetchDeliveries = async () => {
    try {
      const { data, error } = await supabase
        .from('webhook_deliveries')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      
      // Map database fields to component interface
      const mappedDeliveries = (data || []).map(delivery => ({
        ...delivery,
        retry_count: delivery.attempt_count || 0
      }));
      
      setDeliveries(mappedDeliveries);
    } catch (error) {
      console.error('Error fetching deliveries:', error);
      toast.error('Failed to load webhook deliveries');
    }
  };

  const createWebhook = async () => {
    if (!newWebhook.name || !newWebhook.url || newWebhook.events.length === 0) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('webhook_endpoints')
        .insert({
          name: newWebhook.name,
          url: newWebhook.url,
          events: newWebhook.events,
          is_active: true,
          user_id: user.id
        });

      if (error) throw error;

      toast.success('Webhook created successfully');
      setNewWebhook({ name: '', url: '', events: [] });
      fetchWebhooks();
    } catch (error) {
      console.error('Error creating webhook:', error);
      toast.error('Failed to create webhook');
    } finally {
      setLoading(false);
    }
  };

  const toggleWebhook = async (id: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('webhook_endpoints')
        .update({ is_active: !isActive })
        .eq('id', id);

      if (error) throw error;
      
      toast.success(`Webhook ${!isActive ? 'activated' : 'deactivated'}`);
      fetchWebhooks();
    } catch (error) {
      console.error('Error toggling webhook:', error);
      toast.error('Failed to update webhook');
    }
  };

  const deleteWebhook = async (id: string) => {
    try {
      const { error } = await supabase
        .from('webhook_endpoints')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast.success('Webhook deleted');
      fetchWebhooks();
    } catch (error) {
      console.error('Error deleting webhook:', error);
      toast.error('Failed to delete webhook');
    }
  };

  const testWebhook = async (webhook: WebhookEndpoint) => {
    try {
      const { error } = await supabase
        .from('webhook_deliveries')
        .insert({
          webhook_endpoint_id: webhook.id,
          event_type: 'webhook.test',
          payload: {
            event_type: 'webhook.test',
            timestamp: new Date().toISOString(),
            data: {
              message: 'This is a test webhook delivery',
              webhook_id: webhook.id,
              webhook_name: webhook.name
            }
          },
          status: 'pending',
          response_status: 200,
          attempt_count: 1
        });

      if (error) throw error;
      
      toast.success('Test webhook sent');
      fetchDeliveries();
    } catch (error) {
      console.error('Error sending test webhook:', error);
      toast.error('Failed to send test webhook');
    }
  };

  const handleEventToggle = (event: string) => {
    setNewWebhook(prev => ({
      ...prev,
      events: prev.events.includes(event)
        ? prev.events.filter(e => e !== event)
        : [...prev.events, event]
    }));
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Webhook className="h-6 w-6" />
        <h2 className="text-2xl font-bold">Zapier Webhooks & Integrations</h2>
      </div>

      {/* Create New Webhook */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Create New Webhook
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="webhook-name">Webhook Name</Label>
              <Input
                id="webhook-name"
                value={newWebhook.name}
                onChange={(e) => setNewWebhook(prev => ({ ...prev, name: e.target.value }))}
                placeholder="My Zapier Integration"
              />
            </div>
            <div>
              <Label htmlFor="webhook-url">Webhook URL</Label>
              <Input
                id="webhook-url"
                value={newWebhook.url}
                onChange={(e) => setNewWebhook(prev => ({ ...prev, url: e.target.value }))}
                placeholder="https://hooks.zapier.com/hooks/catch/..."
              />
            </div>
          </div>

          <div>
            <Label>Events to Subscribe</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
              {AVAILABLE_EVENTS.map(event => (
                <label key={event} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newWebhook.events.includes(event)}
                    onChange={() => handleEventToggle(event)}
                    className="rounded"
                  />
                  <span className="text-sm">{event}</span>
                </label>
              ))}
            </div>
          </div>

          <Button onClick={createWebhook} disabled={loading}>
            {loading ? 'Creating...' : 'Create Webhook'}
          </Button>
        </CardContent>
      </Card>

      {/* Existing Webhooks */}
      <Card>
        <CardHeader>
          <CardTitle>Active Webhooks</CardTitle>
        </CardHeader>
        <CardContent>
          {webhooks.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No webhooks configured yet. Create your first webhook above.
            </p>
          ) : (
            <div className="space-y-4">
              {webhooks.map(webhook => (
                <div key={webhook.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium">{webhook.name}</h3>
                      <p className="text-sm text-muted-foreground">{webhook.url}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {webhook.events.map(event => (
                          <Badge key={event} variant="secondary" className="text-xs">
                            {event}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant={webhook.is_active ? "destructive" : "default"}
                        onClick={() => toggleWebhook(webhook.id, webhook.is_active)}
                      >
                        {webhook.is_active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => testWebhook(webhook)}
                      >
                        Test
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
          )}
        </CardContent>
      </Card>

      {/* Recent Deliveries */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Webhook Deliveries</CardTitle>
        </CardHeader>
        <CardContent>
          {deliveries.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No webhook deliveries yet.
            </p>
          ) : (
            <div className="space-y-2">
              {deliveries.map(delivery => (
                <div key={delivery.id} className="flex items-center justify-between p-3 border rounded">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(delivery.status)}
                    <div>
                      <p className="font-medium">{delivery.event_type}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(delivery.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant={delivery.status === 'delivered' ? 'default' : 'destructive'}>
                      {delivery.status}
                    </Badge>
                    {delivery.response_status && (
                      <p className="text-sm text-muted-foreground mt-1">
                        HTTP {delivery.response_status}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
