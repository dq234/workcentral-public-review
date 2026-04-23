import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Database,
  Plug,
  Cloud,
  Key,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Settings,
  Zap,
  Globe,
  Shield,
  Activity,
  Clock,
  BarChart3
} from 'lucide-react';

export interface DataSource {
  id: string;
  name: string;
  type: 'api' | 'database' | 'file' | 'webhook' | 'streaming';
  provider: string;
  status: 'connected' | 'disconnected' | 'error' | 'syncing';
  config: DataSourceConfig;
  lastSync?: string;
  recordCount?: number;
  syncFrequency?: string;
  metadata?: Record<string, any>;
}

export interface DataSourceConfig {
  url?: string;
  apiKey?: string;
  headers?: Record<string, string>;
  queryParams?: Record<string, string>;
  authentication?: {
    type: 'bearer' | 'basic' | 'oauth' | 'key';
    credentials: Record<string, string>;
  };
  rateLimiting?: {
    requestsPerMinute: number;
    burst: number;
  };
  transformation?: {
    enabled: boolean;
    script: string;
  };
  caching?: {
    enabled: boolean;
    ttl: number;
  };
}

const DATA_SOURCE_PROVIDERS = [
  { id: 'google-analytics', name: 'Google Analytics', type: 'api', icon: BarChart3 },
  { id: 'facebook-ads', name: 'Facebook Ads', type: 'api', icon: Globe },
  { id: 'stripe', name: 'Stripe', type: 'api', icon: Shield },
  { id: 'shopify', name: 'Shopify', type: 'api', icon: Plug },
  { id: 'hubspot', name: 'HubSpot', type: 'api', icon: Database },
  { id: 'salesforce', name: 'Salesforce', type: 'api', icon: Cloud },
  { id: 'custom-api', name: 'Custom API', type: 'api', icon: Zap },
  { id: 'webhook', name: 'Webhook', type: 'webhook', icon: Activity },
];

interface ApiIntegrationsProps {
  workspaceId?: string;
}

export const ApiIntegrations: React.FC<ApiIntegrationsProps> = ({ workspaceId }) => {
  const [dataSources, setDataSources] = useState<DataSource[]>([
    {
      id: '1',
      name: 'Google Analytics',
      type: 'api',
      provider: 'google-analytics',
      status: 'connected',
      config: {
        url: 'https://analyticsreporting.googleapis.com/v4/reports:batchGet',
        authentication: { type: 'oauth', credentials: {} },
        rateLimiting: { requestsPerMinute: 100, burst: 10 },
        caching: { enabled: true, ttl: 300 }
      },
      lastSync: new Date(Date.now() - 300000).toISOString(),
      recordCount: 15420,
      syncFrequency: '5 minutes'
    },
    {
      id: '2',
      name: 'Stripe Payments',
      type: 'api',
      provider: 'stripe',
      status: 'connected',
      config: {
        url: 'https://api.stripe.com/v1',
        authentication: { type: 'bearer', credentials: {} },
        rateLimiting: { requestsPerMinute: 100, burst: 25 }
      },
      lastSync: new Date(Date.now() - 900000).toISOString(),
      recordCount: 2340,
      syncFrequency: '15 minutes'
    }
  ]);
  
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [showNewSourceForm, setShowNewSourceForm] = useState(false);
  const [newSourceConfig, setNewSourceConfig] = useState<Partial<DataSource>>({
    type: 'api',
    provider: 'custom-api',
    config: {
      rateLimiting: { requestsPerMinute: 60, burst: 10 },
      caching: { enabled: true, ttl: 300 }
    }
  });

  const { toast } = useToast();

  const testConnection = useCallback(async (sourceId: string) => {
    const source = dataSources.find(s => s.id === sourceId);
    if (!source) return;

    setDataSources(prev => prev.map(s => 
      s.id === sourceId ? { ...s, status: 'syncing' } : s
    ));

    // Simulate connection test
    setTimeout(() => {
      const isSuccess = Math.random() > 0.2; // 80% success rate
      setDataSources(prev => prev.map(s => 
        s.id === sourceId 
          ? { ...s, status: isSuccess ? 'connected' : 'error' }
          : s
      ));

      toast({
        title: isSuccess ? "Connection Successful" : "Connection Failed",
        description: isSuccess 
          ? `Successfully connected to ${source.name}` 
          : `Failed to connect to ${source.name}. Please check your credentials.`,
        variant: isSuccess ? "default" : "destructive"
      });
    }, 2000);
  }, [dataSources, toast]);

  const syncData = useCallback(async (sourceId: string) => {
    const source = dataSources.find(s => s.id === sourceId);
    if (!source) return;

    setDataSources(prev => prev.map(s => 
      s.id === sourceId ? { ...s, status: 'syncing' } : s
    ));

    // Simulate data sync
    setTimeout(() => {
      const newRecordCount = source.recordCount! + Math.floor(Math.random() * 100);
      setDataSources(prev => prev.map(s => 
        s.id === sourceId 
          ? { 
              ...s, 
              status: 'connected',
              lastSync: new Date().toISOString(),
              recordCount: newRecordCount
            }
          : s
      ));

      toast({
        title: "Sync Completed",
        description: `Successfully synced data from ${source.name}`,
      });
    }, 3000);
  }, [dataSources, toast]);

  const addDataSource = useCallback(() => {
    if (!newSourceConfig.name || !newSourceConfig.config?.url) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    const newSource: DataSource = {
      id: `source_${Date.now()}`,
      name: newSourceConfig.name!,
      type: newSourceConfig.type!,
      provider: newSourceConfig.provider!,
      status: 'disconnected',
      config: newSourceConfig.config!,
      recordCount: 0,
      syncFrequency: '15 minutes'
    };

    setDataSources(prev => [...prev, newSource]);
    setShowNewSourceForm(false);
    setNewSourceConfig({
      type: 'api',
      provider: 'custom-api',
      config: {
        rateLimiting: { requestsPerMinute: 60, burst: 10 },
        caching: { enabled: true, ttl: 300 }
      }
    });

    toast({
      title: "Data Source Added",
      description: `${newSource.name} has been added successfully.`,
    });
  }, [newSourceConfig, toast]);

  const removeDataSource = useCallback((sourceId: string) => {
    setDataSources(prev => prev.filter(s => s.id !== sourceId));
    if (selectedSource === sourceId) {
      setSelectedSource(null);
    }
    
    toast({
      title: "Data Source Removed",
      description: "Data source has been removed successfully.",
    });
  }, [selectedSource, toast]);

  const getStatusIcon = (status: DataSource['status']) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'disconnected':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'syncing':
        return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
    }
  };

  const getStatusColor = (status: DataSource['status']) => {
    switch (status) {
      case 'connected': return 'bg-green-100 text-green-700';
      case 'disconnected': return 'bg-gray-100 text-gray-700';
      case 'error': return 'bg-red-100 text-red-700';
      case 'syncing': return 'bg-blue-100 text-blue-700';
    }
  };

  const selectedSourceData = selectedSource ? dataSources.find(s => s.id === selectedSource) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">API Integrations & Data Sources</h2>
          <p className="text-muted-foreground">Connect external data sources to enhance your analytics</p>
        </div>
        <Button onClick={() => setShowNewSourceForm(true)}>
          <Plug className="h-4 w-4 mr-2" />
          Add Data Source
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Data Sources List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Connected Data Sources</CardTitle>
              <CardDescription>
                Manage your external data connections and sync settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dataSources.map((source) => (
                  <div
                    key={source.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedSource === source.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                    }`}
                    onClick={() => setSelectedSource(source.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Database className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <h4 className="font-medium">{source.name}</h4>
                          <p className="text-sm text-muted-foreground">{source.provider}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className={getStatusColor(source.status)}>
                          {getStatusIcon(source.status)}
                          {source.status}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="mt-3 grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Records</span>
                        <p className="font-medium">{source.recordCount?.toLocaleString() || 0}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Sync Frequency</span>
                        <p className="font-medium">{source.syncFrequency}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Last Sync</span>
                        <p className="font-medium">
                          {source.lastSync ? new Date(source.lastSync).toLocaleTimeString() : 'Never'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          testConnection(source.id);
                        }}
                        disabled={source.status === 'syncing'}
                      >
                        <Zap className="h-4 w-4 mr-1" />
                        Test
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          syncData(source.id);
                        }}
                        disabled={source.status === 'syncing'}
                      >
                        <RefreshCw className="h-4 w-4 mr-1" />
                        Sync
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeDataSource(source.id);
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Configuration Panel */}
        <div>
          {selectedSourceData ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  {selectedSourceData.name}
                </CardTitle>
                <CardDescription>
                  Configure connection settings and data transformation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Connection URL</Label>
                  <Input 
                    value={selectedSourceData.config.url || ''} 
                    placeholder="https://api.example.com/v1"
                    disabled
                  />
                </div>

                <div>
                  <Label>Authentication Type</Label>
                  <Select value={selectedSourceData.config.authentication?.type} disabled>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bearer">Bearer Token</SelectItem>
                      <SelectItem value="oauth">OAuth 2.0</SelectItem>
                      <SelectItem value="basic">Basic Auth</SelectItem>
                      <SelectItem value="key">API Key</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Rate Limiting</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs">Requests/min</Label>
                      <Input 
                        type="number" 
                        value={selectedSourceData.config.rateLimiting?.requestsPerMinute} 
                        disabled
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Burst</Label>
                      <Input 
                        type="number" 
                        value={selectedSourceData.config.rateLimiting?.burst} 
                        disabled
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <Label>Enable Caching</Label>
                  <Switch 
                    checked={selectedSourceData.config.caching?.enabled} 
                    disabled
                  />
                </div>

                {selectedSourceData.config.caching?.enabled && (
                  <div>
                    <Label>Cache TTL (seconds)</Label>
                    <Input 
                      type="number" 
                      value={selectedSourceData.config.caching.ttl} 
                      disabled
                    />
                  </div>
                )}

                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-2">Connection Health</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Uptime</span>
                      <span className="text-sm font-medium">99.8%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Avg Response Time</span>
                      <span className="text-sm font-medium">245ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Error Rate</span>
                      <span className="text-sm font-medium">0.2%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-64">
                <div className="text-center">
                  <Database className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Select a data source to view configuration
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* New Data Source Form */}
      {showNewSourceForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Data Source</CardTitle>
            <CardDescription>
              Configure a new external data connection
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="source-name">Name</Label>
                <Input
                  id="source-name"
                  value={newSourceConfig.name || ''}
                  onChange={(e) => setNewSourceConfig(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="My API Source"
                />
              </div>
              
              <div>
                <Label htmlFor="source-provider">Provider</Label>
                <Select
                  value={newSourceConfig.provider}
                  onValueChange={(value) => setNewSourceConfig(prev => ({ ...prev, provider: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DATA_SOURCE_PROVIDERS.map(provider => (
                      <SelectItem key={provider.id} value={provider.id}>
                        <span className="flex items-center gap-2">
                          <provider.icon className="h-4 w-4" />
                          {provider.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="source-url">API Endpoint URL</Label>
              <Input
                id="source-url"
                value={newSourceConfig.config?.url || ''}
                onChange={(e) => setNewSourceConfig(prev => ({
                  ...prev,
                  config: { ...prev.config, url: e.target.value }
                }))}
                placeholder="https://api.example.com/v1/data"
              />
            </div>

            <div>
              <Label htmlFor="api-key">API Key</Label>
              <Input
                id="api-key"
                type="password"
                value={newSourceConfig.config?.apiKey || ''}
                onChange={(e) => setNewSourceConfig(prev => ({
                  ...prev,
                  config: { ...prev.config, apiKey: e.target.value }
                }))}
                placeholder="Your API key"
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={addDataSource}>
                <Plug className="h-4 w-4 mr-2" />
                Add Data Source
              </Button>
              <Button variant="outline" onClick={() => setShowNewSourceForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Available Integrations */}
      <Card>
        <CardHeader>
          <CardTitle>Available Integrations</CardTitle>
          <CardDescription>
            Popular data sources you can connect to your analytics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {DATA_SOURCE_PROVIDERS.map((provider) => (
              <div
                key={provider.id}
                className="p-4 border rounded-lg text-center hover:bg-muted/50 cursor-pointer"
                onClick={() => {
                  setNewSourceConfig(prev => ({
                    ...prev,
                    provider: provider.id,
                    name: provider.name,
                    type: provider.type as DataSource['type']
                  }));
                  setShowNewSourceForm(true);
                }}
              >
                <provider.icon className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <h4 className="font-medium text-sm">{provider.name}</h4>
                <p className="text-xs text-muted-foreground">{provider.type}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};