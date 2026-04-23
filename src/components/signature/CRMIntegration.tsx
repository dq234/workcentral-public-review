import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  Users, 
  Building, 
  CheckCircle, 
  AlertCircle,
  Settings,
  ExternalLink,
  RefreshCw,
  Plus,
  Trash2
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface CRMProvider {
  id: string;
  name: string;
  description: string;
  auth_type: string;
  config_schema: any;
}

interface CRMIntegration {
  id: string;
  name: string;
  provider_id: string;
  config: any;
  is_active: boolean;
  sync_status: string;
  last_sync?: string;
  provider: CRMProvider;
}

interface CRMIntegrationProps {
  onIntegrationChange: () => void;
}

const CRMIntegration: React.FC<CRMIntegrationProps> = ({ onIntegrationChange }) => {
  const [providers, setProviders] = useState<CRMProvider[]>([]);
  const [integrations, setIntegrations] = useState<CRMIntegration[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<string>('');
  const [formData, setFormData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProviders();
    loadIntegrations();
  }, []);

  const loadProviders = async () => {
    try {
      const { data, error } = await supabase
        .from('integration_providers')
        .select('*')
        .eq('type', 'crm')
        .eq('is_active', true);

      if (error) throw error;
      setProviders(data || []);
    } catch (error) {
      console.error('Error loading CRM providers:', error);
      toast.error('Failed to load CRM providers');
    }
  };

  const loadIntegrations = async () => {
    try {
      const { data, error } = await supabase
        .from('user_integrations')
        .select(`
          *,
          provider:integration_providers(*)
        `)
        .eq('integration_providers.type', 'crm');

      if (error) throw error;
      setIntegrations(data || []);
    } catch (error) {
      console.error('Error loading CRM integrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddIntegration = async () => {
    if (!selectedProvider) {
      toast.error('Please select a CRM provider');
      return;
    }

    setSaving(true);
    try {
      const provider = providers.find(p => p.id === selectedProvider);
      if (!provider) throw new Error('Provider not found');

      // For OAuth providers, initiate OAuth flow
      if (provider.auth_type === 'oauth') {
        // In a real implementation, this would redirect to OAuth provider
        toast.info('OAuth flow would be initiated here');
        return;
      }

      // For API key providers, save directly
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('user_integrations')
        .insert([{
          provider_id: selectedProvider,
          name: formData.name || provider.name,
          config: formData,
          user_id: user.id,
          is_active: true
        }]);

      if (error) throw error;

      toast.success('CRM integration added successfully');
      setShowAddDialog(false);
      setSelectedProvider('');
      setFormData({});
      loadIntegrations();
      onIntegrationChange();
    } catch (error) {
      console.error('Error adding CRM integration:', error);
      toast.error('Failed to add CRM integration');
    } finally {
      setSaving(false);
    }
  };

  const syncCRMData = async (integrationId: string) => {
    try {
      // Update status
      await supabase
        .from('user_integrations')
        .update({ sync_status: 'syncing' })
        .eq('id', integrationId);

      // Call sync edge function
      const { error } = await supabase.functions.invoke('sync-crm-data', {
        body: { integrationId }
      });

      if (error) throw error;

      toast.success('CRM sync started');
      loadIntegrations();
    } catch (error) {
      console.error('Error syncing CRM data:', error);
      toast.error('Failed to sync CRM data');
    }
  };

  const deleteIntegration = async (integrationId: string) => {
    try {
      const { error } = await supabase
        .from('user_integrations')
        .delete()
        .eq('id', integrationId);

      if (error) throw error;

      toast.success('CRM integration removed');
      loadIntegrations();
      onIntegrationChange();
    } catch (error) {
      console.error('Error deleting integration:', error);
      toast.error('Failed to remove integration');
    }
  };

  const toggleIntegration = async (integrationId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('user_integrations')
        .update({ is_active: isActive })
        .eq('id', integrationId);

      if (error) throw error;

      toast.success(`Integration ${isActive ? 'enabled' : 'disabled'}`);
      loadIntegrations();
    } catch (error) {
      console.error('Error toggling integration:', error);
      toast.error('Failed to update integration');
    }
  };

  const renderConfigForm = () => {
    const provider = providers.find(p => p.id === selectedProvider);
    if (!provider) return null;

    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="integration-name">Integration Name</Label>
          <Input
            id="integration-name"
            value={formData.name || ''}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder={`${provider.name} Integration`}
          />
        </div>

        {provider.auth_type === 'api_key' && (
          <div className="space-y-2">
            <Label htmlFor="api-token">API Token</Label>
            <Input
              id="api-token"
              type="password"
              value={formData.api_token || ''}
              onChange={(e) => setFormData({ ...formData, api_token: e.target.value })}
              placeholder="Enter your API token"
            />
          </div>
        )}

        {provider.auth_type === 'oauth' && (
          <div className="space-y-2">
            <Label htmlFor="client-id">Client ID</Label>
            <Input
              id="client-id"
              value={formData.client_id || ''}
              onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
              placeholder="Enter OAuth client ID"
            />
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="sync-frequency">Sync Frequency</Label>
          <Select value={formData.sync_frequency || 'hourly'} onValueChange={(value) => setFormData({ ...formData, sync_frequency: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="manual">Manual</SelectItem>
              <SelectItem value="hourly">Every Hour</SelectItem>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    );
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
            <Building className="h-5 w-5" />
            CRM Integrations
          </h3>
          <p className="text-sm text-muted-foreground">
            Sync contacts and deals with your CRM system
          </p>
        </div>
        
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add CRM Integration
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add CRM Integration</DialogTitle>
              <DialogDescription>
                Connect your CRM system to sync contacts and deals
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="provider">CRM Provider</Label>
                <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select CRM provider" />
                  </SelectTrigger>
                  <SelectContent>
                    {providers.map((provider) => (
                      <SelectItem key={provider.id} value={provider.id}>
                        {provider.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {selectedProvider && renderConfigForm()}
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddIntegration} disabled={saving}>
                {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Add Integration'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Integration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((integration) => (
          <Card key={integration.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Building className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">{integration.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{integration.provider.name}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Switch
                  checked={integration.is_active}
                  onCheckedChange={(checked) => toggleIntegration(integration.id, checked)}
                />
                <Badge 
                  variant="outline" 
                  className={integration.sync_status === 'success' ? 'text-green-700 border-green-200' : 
                           integration.sync_status === 'error' ? 'text-red-700 border-red-200' : 
                           'text-gray-700 border-gray-200'}
                >
                  {integration.sync_status === 'success' && <CheckCircle className="h-3 w-3 mr-1" />}
                  {integration.sync_status === 'error' && <AlertCircle className="h-3 w-3 mr-1" />}
                  {integration.sync_status === 'syncing' && <RefreshCw className="h-3 w-3 mr-1 animate-spin" />}
                  {integration.sync_status}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-3">
                {integration.last_sync && (
                  <div className="text-sm text-muted-foreground">
                    Last sync: {new Date(integration.last_sync).toLocaleString()}
                  </div>
                )}
                
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => syncCRMData(integration.id)}
                    disabled={integration.sync_status === 'syncing'}
                  >
                    <RefreshCw className={`h-4 w-4 mr-1 ${integration.sync_status === 'syncing' ? 'animate-spin' : ''}`} />
                    Sync Now
                  </Button>
                  
                  <Button size="sm" variant="outline">
                    <Settings className="h-4 w-4" />
                  </Button>
                  
                  <Button size="sm" variant="outline">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                  
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => deleteIntegration(integration.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                
                {/* Sync Statistics */}
                <div className="grid grid-cols-2 gap-4 pt-3 border-t">
                  <div className="text-center">
                    <div className="text-lg font-semibold">247</div>
                    <div className="text-xs text-muted-foreground">Contacts Synced</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold">18</div>
                    <div className="text-xs text-muted-foreground">Deals Created</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {integrations.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Building className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No CRM Integrations</h3>
            <p className="text-muted-foreground mb-4">
              Connect your CRM system to automatically sync contacts and deals when documents are signed
            </p>
            <Button onClick={() => setShowAddDialog(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Your First CRM Integration
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CRMIntegration;