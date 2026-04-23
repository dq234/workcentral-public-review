import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CreditCard, Settings, Plus, Trash2, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useProfile } from '@/hooks/useProfile';

interface PaymentGateway {
  id: string;
  name: string;
  provider: string;
  configuration: any;
  is_active: boolean;
  is_default: boolean;
  supported_currencies: string[];
  created_at: string;
}

interface PaymentLog {
  id: string;
  transaction_reference: string;
  status: string;
  error_message?: string;
  processing_time_ms?: number;
  created_at: string;
  gateway: PaymentGateway;
}

export function PaymentGatewayIntegration() {
  const { profile } = useProfile();
  const [gateways, setGateways] = useState<PaymentGateway[]>([]);
  const [logs, setLogs] = useState<PaymentLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newGateway, setNewGateway] = useState({
    name: '',
    provider: '',
    api_key: '',
    secret_key: '',
    webhook_url: '',
    supported_currencies: ['USD']
  });

  useEffect(() => {
    if (profile?.workspace_id) {
      loadGateways();
      loadLogs();
    }
  }, [profile?.workspace_id]);

  const loadGateways = async () => {
    try {
      const { data, error } = await supabase
        .from('payment_gateways')
        .select('*')
        .eq('workspace_id', profile?.workspace_id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setGateways(data || []);
    } catch (error) {
      console.error('Error loading payment gateways:', error);
      toast.error('Failed to load payment gateways');
    }
  };

  const loadLogs = async () => {
    try {
      const { data, error } = await supabase
        .from('payment_transactions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      
      setLogs((data || []).map((tx: any) => ({
        id: tx.id,
        transaction_reference: tx.transaction_reference || tx.id.substring(0, 12),
        status: tx.status || 'unknown',
        error_message: tx.error_message,
        processing_time_ms: tx.processing_time_ms,
        created_at: tx.created_at,
        gateway: gateways[0] || {} as PaymentGateway
      })));
    } catch (error) {
      console.error('Error loading payment logs:', error);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddGateway = async () => {
    if (!newGateway.name || !newGateway.provider) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const { error } = await supabase
        .from('payment_gateways')
        .insert({
          workspace_id: profile?.workspace_id,
          name: newGateway.name,
          provider: newGateway.provider,
          configuration: {
            api_key: newGateway.api_key,
            secret_key: newGateway.secret_key,
            webhook_url: newGateway.webhook_url
          },
          supported_currencies: newGateway.supported_currencies,
          is_active: true,
          is_default: gateways.length === 0
        });

      if (error) throw error;

      toast.success('Payment gateway added successfully');
      setShowAddForm(false);
      setNewGateway({
        name: '',
        provider: '',
        api_key: '',
        secret_key: '',
        webhook_url: '',
        supported_currencies: ['USD']
      });
      loadGateways();
    } catch (error) {
      console.error('Error adding payment gateway:', error);
      toast.error('Failed to add payment gateway');
    }
  };

  const toggleGatewayStatus = async (gatewayId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('payment_gateways')
        .update({ is_active: isActive })
        .eq('id', gatewayId);

      if (error) throw error;

      toast.success(`Gateway ${isActive ? 'activated' : 'deactivated'}`);
      loadGateways();
    } catch (error) {
      console.error('Error updating gateway status:', error);
      toast.error('Failed to update gateway status');
    }
  };

  const setDefaultGateway = async (gatewayId: string) => {
    try {
      // First, remove default from all gateways
      await supabase
        .from('payment_gateways')
        .update({ is_default: false })
        .eq('workspace_id', profile?.workspace_id);

      // Then set the selected gateway as default
      const { error } = await supabase
        .from('payment_gateways')
        .update({ is_default: true })
        .eq('id', gatewayId);

      if (error) throw error;

      toast.success('Default gateway updated');
      loadGateways();
    } catch (error) {
      console.error('Error setting default gateway:', error);
      toast.error('Failed to set default gateway');
    }
  };

  const deleteGateway = async (gatewayId: string) => {
    if (!confirm('Are you sure you want to delete this payment gateway?')) return;

    try {
      const { error } = await supabase
        .from('payment_gateways')
        .delete()
        .eq('id', gatewayId);

      if (error) throw error;

      toast.success('Payment gateway deleted');
      loadGateways();
    } catch (error) {
      console.error('Error deleting gateway:', error);
      toast.error('Failed to delete gateway');
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Payment Gateway Integration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Payment Gateway Integration
        </CardTitle>
        <CardDescription>
          Manage payment processing integrations and view transaction logs
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="gateways" className="space-y-4">
          <TabsList>
            <TabsTrigger value="gateways">Payment Gateways</TabsTrigger>
            <TabsTrigger value="logs">Processing Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="gateways" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Configured Gateways</h3>
              <Button onClick={() => setShowAddForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Gateway
              </Button>
            </div>

            {showAddForm && (
              <Card>
                <CardHeader>
                  <CardTitle>Add New Payment Gateway</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="gateway-name">Gateway Name</Label>
                      <Input
                        id="gateway-name"
                        value={newGateway.name}
                        onChange={(e) => setNewGateway({ ...newGateway, name: e.target.value })}
                        placeholder="e.g., Stripe Production"
                      />
                    </div>
                    <div>
                      <Label htmlFor="provider">Provider</Label>
                      <Select value={newGateway.provider} onValueChange={(value) => setNewGateway({ ...newGateway, provider: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select provider" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="stripe">Stripe</SelectItem>
                          <SelectItem value="paystack">Paystack</SelectItem>
                          <SelectItem value="flutterwave">Flutterwave</SelectItem>
                          <SelectItem value="paypal">PayPal</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="api-key">API Key</Label>
                      <Input
                        id="api-key"
                        type="password"
                        value={newGateway.api_key}
                        onChange={(e) => setNewGateway({ ...newGateway, api_key: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="secret-key">Secret Key</Label>
                      <Input
                        id="secret-key"
                        type="password"
                        value={newGateway.secret_key}
                        onChange={(e) => setNewGateway({ ...newGateway, secret_key: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="webhook-url">Webhook URL</Label>
                    <Input
                      id="webhook-url"
                      value={newGateway.webhook_url}
                      onChange={(e) => setNewGateway({ ...newGateway, webhook_url: e.target.value })}
                      placeholder="https://your-domain.com/webhook"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={handleAddGateway}>Add Gateway</Button>
                    <Button variant="outline" onClick={() => setShowAddForm(false)}>Cancel</Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="space-y-4">
              {gateways.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No payment gateways configured. Add one to get started.
                </div>
              ) : (
                gateways.map((gateway) => (
                  <Card key={gateway.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div>
                            <h4 className="font-medium">{gateway.name}</h4>
                            <p className="text-sm text-muted-foreground capitalize">{gateway.provider}</p>
                          </div>
                          <div className="flex gap-2">
                            {gateway.is_default && (
                              <Badge variant="default">Default</Badge>
                            )}
                            <Badge variant={gateway.is_active ? "secondary" : "destructive"}>
                              {gateway.is_active ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={gateway.is_active}
                            onCheckedChange={(checked) => toggleGatewayStatus(gateway.id, checked)}
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setDefaultGateway(gateway.id)}
                            disabled={gateway.is_default}
                          >
                            Set Default
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteGateway(gateway.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="mt-4 text-sm text-muted-foreground">
                        Currencies: {gateway.supported_currencies.join(', ')}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="logs" className="space-y-4">
            <h3 className="text-lg font-medium">Recent Processing Logs</h3>
            
            <div className="space-y-2">
              {logs.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No payment processing logs yet.
                </div>
              ) : (
                logs.map((log) => (
                  <Card key={log.id}>
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            {log.status === 'success' ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-red-500" />
                            )}
                            <span className="font-mono text-sm">{log.transaction_reference}</span>
                          </div>
                          <Badge variant={log.status === 'success' ? 'secondary' : 'destructive'}>
                            {log.status}
                          </Badge>
                        </div>
                        
                        <div className="text-sm text-muted-foreground">
                          {new Date(log.created_at).toLocaleString()}
                          {log.processing_time_ms && (
                            <span className="ml-2">({log.processing_time_ms}ms)</span>
                          )}
                        </div>
                      </div>
                      
                      {log.error_message && (
                        <div className="mt-2 text-sm text-red-600">
                          Error: {log.error_message}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}