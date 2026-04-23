import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plug, 
  Settings, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle,
  Plus,
  ExternalLink,
  Trash2,
  Edit,
  Search,
  Filter
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import CRMIntegration from './CRMIntegration';
import StorageIntegration from './StorageIntegration';
import WebhookManager from './WebhookManager';
import APIManager from './APIManager';

interface IntegrationProvider {
  id: string;
  name: string;
  type: 'crm' | 'storage' | 'webhook' | 'api';
  description: string;
  auth_type: string;
  icon_url?: string;
  is_active: boolean;
}

interface UserIntegration {
  id: string;
  provider_id: string;
  name: string;
  is_active: boolean;
  last_sync?: string;
  sync_status: 'idle' | 'syncing' | 'error' | 'success';
  error_message?: string;
  provider: IntegrationProvider;
}

const IntegrationHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'crm' | 'storage' | 'webhooks' | 'api'>('overview');
  const [providers, setProviders] = useState<IntegrationProvider[]>([]);
  const [userIntegrations, setUserIntegrations] = useState<UserIntegration[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProviders();
    loadUserIntegrations();
  }, []);

  const loadProviders = async () => {
    try {
      const { data, error } = await supabase
        .from('integration_providers')
        .select('*')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setProviders((data || []).map(provider => ({
        ...provider,
        type: provider.type as 'crm' | 'storage' | 'webhook' | 'api'
      })));
    } catch (error) {
      console.error('Error loading providers:', error);
      toast.error('Failed to load integration providers');
    }
  };

  const loadUserIntegrations = async () => {
    try {
      const { data, error } = await supabase
        .from('user_integrations')
        .select(`
          *,
          provider:integration_providers(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUserIntegrations((data || []).map(integration => ({
        ...integration,
        sync_status: integration.sync_status as 'success' | 'error' | 'syncing' | 'idle',
        provider: {
          ...integration.provider,
          type: integration.provider.type as 'crm' | 'storage' | 'api' | 'webhook'
        }
      })));
    } catch (error) {
      console.error('Error loading user integrations:', error);
      toast.error('Failed to load your integrations');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-500/10 text-green-700 border-green-200';
      case 'syncing': return 'bg-blue-500/10 text-blue-700 border-blue-200';
      case 'error': return 'bg-red-500/10 text-red-700 border-red-200';
      case 'idle': return 'bg-gray-500/10 text-gray-700 border-gray-200';
      default: return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="h-4 w-4" />;
      case 'syncing': return <RefreshCw className="h-4 w-4 animate-spin" />;
      case 'error': return <AlertCircle className="h-4 w-4" />;
      default: return <Plug className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'crm': return 'bg-blue-500/10 text-blue-700 border-blue-200';
      case 'storage': return 'bg-green-500/10 text-green-700 border-green-200';
      case 'webhook': return 'bg-purple-500/10 text-purple-700 border-purple-200';
      case 'api': return 'bg-orange-500/10 text-orange-700 border-orange-200';
      default: return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         provider.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || provider.type === filterType;
    return matchesSearch && matchesType;
  });

  const syncIntegration = async (integrationId: string) => {
    try {
      // Update status to syncing
      await supabase
        .from('user_integrations')
        .update({ sync_status: 'syncing' })
        .eq('id', integrationId);

      // Trigger sync via edge function
      const { error } = await supabase.functions.invoke('sync-integration', {
        body: { integrationId }
      });

      if (error) throw error;

      toast.success('Sync started successfully');
      loadUserIntegrations();
    } catch (error) {
      console.error('Error syncing integration:', error);
      toast.error('Failed to start sync');
    }
  };

  const deleteIntegration = async (integrationId: string) => {
    try {
      const { error } = await supabase
        .from('user_integrations')
        .delete()
        .eq('id', integrationId);

      if (error) throw error;

      toast.success('Integration removed successfully');
      loadUserIntegrations();
    } catch (error) {
      console.error('Error deleting integration:', error);
      toast.error('Failed to remove integration');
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
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Plug className="h-6 w-6" />
            Integration Hub
          </h2>
          <p className="text-muted-foreground">
            Connect your signature workflow with external systems
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="crm">CRM Systems</TabsTrigger>
          <TabsTrigger value="storage">Cloud Storage</TabsTrigger>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          <TabsTrigger value="api">API Access</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Active Integrations Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Plug className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Total Integrations</p>
                    <p className="text-2xl font-bold">{userIntegrations.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Active</p>
                    <p className="text-2xl font-bold">
                      {userIntegrations.filter(i => i.is_active).length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <RefreshCw className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Syncing</p>
                    <p className="text-2xl font-bold">
                      {userIntegrations.filter(i => i.sync_status === 'syncing').length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Errors</p>
                    <p className="text-2xl font-bold">
                      {userIntegrations.filter(i => i.sync_status === 'error').length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search and Filter */}
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  className="pl-10"
                  placeholder="Search integrations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <select
              className="px-3 py-2 border rounded-md bg-background"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="crm">CRM</option>
              <option value="storage">Storage</option>
              <option value="webhook">Webhooks</option>
              <option value="api">API</option>
            </select>
          </div>

          {/* Available Integrations */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Available Integrations</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProviders.map((provider) => (
                <Card key={provider.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Plug className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-semibold">{provider.name}</h4>
                          <Badge variant="outline" className={getTypeColor(provider.type)}>
                            {provider.type}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-4">
                      {provider.description}
                    </p>
                    
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => {
                          // Navigate to specific integration setup
                          if (provider.type === 'crm') setActiveTab('crm');
                          else if (provider.type === 'storage') setActiveTab('storage');
                          else if (provider.type === 'webhook') setActiveTab('webhooks');
                          else if (provider.type === 'api') setActiveTab('api');
                        }}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Connect
                      </Button>
                      <Button variant="outline" size="sm">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Active Integrations */}
          {userIntegrations.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Your Integrations</h3>
              <div className="space-y-4">
                {userIntegrations.map((integration) => (
                  <Card key={integration.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Plug className="h-5 w-5 text-primary" />
                          </div>
                          
                          <div>
                            <h4 className="font-semibold">{integration.name}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className={getTypeColor(integration.provider.type)}>
                                {integration.provider.name}
                              </Badge>
                              <Badge variant="outline" className={getStatusColor(integration.sync_status)}>
                                {getStatusIcon(integration.sync_status)}
                                {integration.sync_status}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {integration.last_sync && (
                            <div className="text-xs text-muted-foreground">
                              Last sync: {new Date(integration.last_sync).toLocaleDateString()}
                            </div>
                          )}
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => syncIntegration(integration.id)}
                            disabled={integration.sync_status === 'syncing'}
                          >
                            <RefreshCw className={`h-4 w-4 ${integration.sync_status === 'syncing' ? 'animate-spin' : ''}`} />
                          </Button>
                          
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => deleteIntegration(integration.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {integration.error_message && (
                        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
                          <p className="text-sm text-red-700">{integration.error_message}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="crm" className="space-y-6">
          <CRMIntegration onIntegrationChange={loadUserIntegrations} />
        </TabsContent>

        <TabsContent value="storage" className="space-y-6">
          <StorageIntegration onIntegrationChange={loadUserIntegrations} />
        </TabsContent>

        <TabsContent value="webhooks" className="space-y-6">
          <WebhookManager />
        </TabsContent>

        <TabsContent value="api" className="space-y-6">
          <APIManager />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default IntegrationHub;