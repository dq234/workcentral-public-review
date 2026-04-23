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
  Key, 
  Plus, 
  Trash2, 
  Edit, 
  Copy, 
  Eye, 
  EyeOff,
  Shield,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  RefreshCw,
  Download,
  Upload
} from "lucide-react";

interface APIKey {
  id: string;
  name: string;
  service: string;
  keyType: 'api_key' | 'bearer_token' | 'oauth_token' | 'basic_auth';
  key: string;
  secret?: string;
  scopes: string[];
  status: 'active' | 'expired' | 'revoked';
  createdAt: string;
  expiresAt?: string;
  lastUsed?: string;
  usageCount: number;
  rateLimitDaily?: number;
  rateLimitHourly?: number;
  environment: 'production' | 'sandbox' | 'development';
  description?: string;
}

interface KeyUsageLog {
  id: string;
  keyId: string;
  timestamp: string;
  endpoint: string;
  method: string;
  statusCode: number;
  responseTime: number;
  rateLimitRemaining?: number;
}

const APIKeyManager: React.FC = () => {
  const [apiKeys, setApiKeys] = useState<APIKey[]>([
    {
      id: '1',
      name: 'Salesforce Production API',
      service: 'Salesforce',
      keyType: 'oauth_token',
      key: 'sf_prod_api_key_12345',
      secret: 'sf_prod_secret_67890',
      scopes: ['api', 'refresh_token', 'full'],
      status: 'active',
      createdAt: '2024-07-15T10:00:00Z',
      expiresAt: '2024-10-15T10:00:00Z',
      lastUsed: '5 minutes ago',
      usageCount: 15432,
      rateLimitDaily: 100000,
      rateLimitHourly: 5000,
      environment: 'production',
      description: 'Main production API key for Salesforce integration'
    },
    {
      id: '2',
      name: 'DocuSign API Key',
      service: 'DocuSign',
      keyType: 'api_key',
      key: 'ds_api_key_abcdef',
      scopes: ['signature', 'extended'],
      status: 'active',
      createdAt: '2024-06-20T14:30:00Z',
      lastUsed: '2 hours ago',
      usageCount: 892,
      rateLimitDaily: 1000,
      rateLimitHourly: 50,
      environment: 'production',
      description: 'DocuSign eSignature API access'
    },
    {
      id: '3',
      name: 'Stripe Test Key',
      service: 'Stripe',
      keyType: 'api_key',
      key: 'sk_test_123456789',
      scopes: ['read', 'write'],
      status: 'active',
      createdAt: '2024-08-01T09:15:00Z',
      lastUsed: '1 day ago',
      usageCount: 156,
      environment: 'sandbox',
      description: 'Test environment for payment processing'
    },
    {
      id: '4',
      name: 'OpenAI API Key',
      service: 'OpenAI',
      keyType: 'bearer_token',
      key: 'sk-openai789xyz',
      scopes: ['api'],
      status: 'expired',
      createdAt: '2024-05-10T16:45:00Z',
      expiresAt: '2024-08-10T16:45:00Z',
      lastUsed: '3 days ago',
      usageCount: 2341,
      rateLimitDaily: 10000,
      environment: 'production',
      description: 'AI content generation and processing'
    }
  ]);

  const [usageLogs, setUsageLogs] = useState<KeyUsageLog[]>([
    {
      id: '1',
      keyId: '1',
      timestamp: '2024-08-15T10:30:00Z',
      endpoint: '/services/data/v58.0/sobjects/Lead',
      method: 'POST',
      statusCode: 201,
      responseTime: 340,
      rateLimitRemaining: 4850
    },
    {
      id: '2',
      keyId: '2',
      timestamp: '2024-08-15T08:15:00Z',
      endpoint: '/v2.1/accounts/123/envelopes',
      method: 'GET',
      statusCode: 200,
      responseTime: 520,
      rateLimitRemaining: 45
    },
    {
      id: '3',
      keyId: '3',
      timestamp: '2024-08-14T15:20:00Z',
      endpoint: '/v1/charges',
      method: 'POST',
      statusCode: 200,
      responseTime: 180
    }
  ]);

  const [newApiKey, setNewApiKey] = useState<Partial<APIKey>>({
    name: '',
    service: '',
    keyType: 'api_key',
    key: '',
    secret: '',
    scopes: [],
    environment: 'sandbox'
  });

  const [showNewKeyForm, setShowNewKeyForm] = useState(false);
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const { toast } = useToast();

  const availableServices = [
    'Salesforce', 'DocuSign', 'Stripe', 'OpenAI', 'Zapier', 'Slack', 'Mailchimp', 
    'HubSpot', 'Zoom', 'Microsoft Graph', 'Google Workspace', 'AWS', 'Azure'
  ];

  const availableScopes = {
    'Salesforce': ['api', 'refresh_token', 'full', 'chatter_api', 'custom_permissions'],
    'DocuSign': ['signature', 'extended', 'impersonation'],
    'Stripe': ['read', 'write'],
    'OpenAI': ['api'],
    'Zapier': ['read', 'write'],
    'Slack': ['channels:read', 'chat:write', 'users:read'],
    'Default': ['read', 'write', 'admin']
  };

  const addApiKey = () => {
    if (!newApiKey.name || !newApiKey.service || !newApiKey.key) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    const apiKey: APIKey = {
      id: Date.now().toString(),
      name: newApiKey.name,
      service: newApiKey.service,
      keyType: newApiKey.keyType || 'api_key',
      key: newApiKey.key,
      secret: newApiKey.secret,
      scopes: newApiKey.scopes || [],
      status: 'active',
      createdAt: new Date().toISOString(),
      usageCount: 0,
      environment: newApiKey.environment || 'sandbox',
      description: newApiKey.description
    };

    setApiKeys(prev => [...prev, apiKey]);
    setNewApiKey({
      name: '',
      service: '',
      keyType: 'api_key',
      key: '',
      secret: '',
      scopes: [],
      environment: 'sandbox'
    });
    setShowNewKeyForm(false);
    
    toast({
      title: "API Key Added",
      description: "New API key has been saved securely.",
    });
  };

  const revokeApiKey = (id: string) => {
    setApiKeys(prev => prev.map(key => 
      key.id === id ? { ...key, status: 'revoked' as const } : key
    ));
    toast({
      title: "API Key Revoked",
      description: "The API key has been revoked and can no longer be used.",
      variant: "destructive"
    });
  };

  const regenerateApiKey = (id: string) => {
    const newKey = `new_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setApiKeys(prev => prev.map(key => 
      key.id === id ? { 
        ...key, 
        key: newKey,
        usageCount: 0,
        createdAt: new Date().toISOString(),
        lastUsed: undefined
      } : key
    ));
    toast({
      title: "API Key Regenerated",
      description: "A new API key has been generated. Please update your integrations.",
    });
  };

  const copyApiKey = (key: string) => {
    navigator.clipboard.writeText(key);
    toast({
      title: "API Key Copied",
      description: "API key has been copied to clipboard.",
    });
  };

  const toggleKeyVisibility = (keyId: string) => {
    setShowKeys(prev => ({
      ...prev,
      [keyId]: !prev[keyId]
    }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'expired': return 'bg-yellow-500';
      case 'revoked': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'expired': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'revoked': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const exportKeys = () => {
    const exportData = apiKeys.map(key => ({
      ...key,
      key: '***REDACTED***',
      secret: key.secret ? '***REDACTED***' : undefined
    }));
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `api-keys-export-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    toast({
      title: "Export Complete",
      description: "API keys exported successfully (sensitive data redacted).",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">API Key Management</h2>
          <p className="text-muted-foreground">Manage API keys and authentication tokens</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportKeys}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => setShowNewKeyForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add API Key
          </Button>
        </div>
      </div>

      {/* API Keys Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Keys</p>
                <p className="text-2xl font-bold">{apiKeys.length}</p>
              </div>
              <Key className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600">
                  {apiKeys.filter(k => k.status === 'active').length}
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
                <p className="text-sm text-muted-foreground">Expired</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {apiKeys.filter(k => k.status === 'expired').length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Usage</p>
                <p className="text-2xl font-bold">
                  {apiKeys.reduce((sum, k) => sum + k.usageCount, 0).toLocaleString()}
                </p>
              </div>
              <Shield className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* New API Key Form */}
      {showNewKeyForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New API Key</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Key Name</Label>
                <Input
                  placeholder="e.g., Salesforce Production API"
                  value={newApiKey.name || ''}
                  onChange={(e) => setNewApiKey(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Service</Label>
                <Select onValueChange={(service) => setNewApiKey(prev => ({ ...prev, service }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select service" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableServices.map(service => (
                      <SelectItem key={service} value={service}>{service}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Key Type</Label>
                <Select 
                  value={newApiKey.keyType || 'api_key'}
                  onValueChange={(keyType: any) => setNewApiKey(prev => ({ ...prev, keyType }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="api_key">API Key</SelectItem>
                    <SelectItem value="bearer_token">Bearer Token</SelectItem>
                    <SelectItem value="oauth_token">OAuth Token</SelectItem>
                    <SelectItem value="basic_auth">Basic Auth</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Environment</Label>
                <Select 
                  value={newApiKey.environment || 'sandbox'}
                  onValueChange={(environment: any) => setNewApiKey(prev => ({ ...prev, environment }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="development">Development</SelectItem>
                    <SelectItem value="sandbox">Sandbox</SelectItem>
                    <SelectItem value="production">Production</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>API Key</Label>
              <Input
                placeholder="Enter API key"
                value={newApiKey.key || ''}
                onChange={(e) => setNewApiKey(prev => ({ ...prev, key: e.target.value }))}
              />
            </div>

            {(newApiKey.keyType === 'oauth_token' || newApiKey.keyType === 'basic_auth') && (
              <div className="space-y-2">
                <Label>Secret</Label>
                <Input
                  type="password"
                  placeholder="Enter secret"
                  value={newApiKey.secret || ''}
                  onChange={(e) => setNewApiKey(prev => ({ ...prev, secret: e.target.value }))}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                placeholder="Describe the purpose of this API key"
                value={newApiKey.description || ''}
                onChange={(e) => setNewApiKey(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={addApiKey}>Add API Key</Button>
              <Button variant="outline" onClick={() => setShowNewKeyForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* API Keys List */}
      <Card>
        <CardHeader>
          <CardTitle>API Keys</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {apiKeys.map(apiKey => (
              <div key={apiKey.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{apiKey.name}</h3>
                      {getStatusIcon(apiKey.status)}
                      <Badge variant={apiKey.status === 'active' ? 'default' : 'destructive'}>
                        {apiKey.status}
                      </Badge>
                      <Badge variant="outline">{apiKey.environment}</Badge>
                    </div>
                    
                    <div className="text-sm text-muted-foreground mb-2">
                      <span className="font-medium">{apiKey.service}</span> • {apiKey.keyType}
                    </div>

                    {apiKey.description && (
                      <p className="text-sm text-muted-foreground mb-3">{apiKey.description}</p>
                    )}

                    <div className="flex items-center gap-2 mb-3">
                      <span className="font-mono bg-muted px-2 py-1 rounded text-xs">
                        {showKeys[apiKey.id] 
                          ? apiKey.key 
                          : '•'.repeat(Math.min(apiKey.key.length, 20))
                        }
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => toggleKeyVisibility(apiKey.id)}
                      >
                        {showKeys[apiKey.id] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyApiKey(apiKey.key)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>

                    {apiKey.scopes.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {apiKey.scopes.map(scope => (
                          <Badge key={scope} variant="outline" className="text-xs">
                            {scope}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Usage: </span>
                        <span className="font-medium">{apiKey.usageCount.toLocaleString()}</span>
                      </div>
                      {apiKey.rateLimitDaily && (
                        <div>
                          <span className="text-muted-foreground">Daily Limit: </span>
                          <span>{apiKey.rateLimitDaily.toLocaleString()}</span>
                        </div>
                      )}
                      <div>
                        <span className="text-muted-foreground">Created: </span>
                        <span>{new Date(apiKey.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Last Used: </span>
                        <span>{apiKey.lastUsed || 'Never'}</span>
                      </div>
                    </div>

                    {apiKey.expiresAt && (
                      <div className="mt-2 text-sm">
                        <span className="text-muted-foreground">Expires: </span>
                        <span className={
                          new Date(apiKey.expiresAt) < new Date() 
                            ? 'text-red-600 font-medium' 
                            : 'text-yellow-600'
                        }>
                          {new Date(apiKey.expiresAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    {apiKey.status === 'active' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => regenerateApiKey(apiKey.id)}
                      >
                        <RefreshCw className="h-4 w-4 mr-1" />
                        Regenerate
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedKey(apiKey.id)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    {apiKey.status === 'active' && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => revokeApiKey(apiKey.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Usage */}
      <Card>
        <CardHeader>
          <CardTitle>Recent API Usage</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {usageLogs.slice(0, 10).map(log => (
              <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    log.statusCode >= 200 && log.statusCode < 300 ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <div>
                    <div className="font-medium">
                      {apiKeys.find(k => k.id === log.keyId)?.name}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {log.method} {log.endpoint}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div className="text-right">
                    <div className="font-medium">{log.statusCode}</div>
                    <div className="text-muted-foreground">{log.responseTime}ms</div>
                  </div>
                  <div className="text-muted-foreground">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </div>
                  {log.rateLimitRemaining && (
                    <div className="text-xs text-muted-foreground">
                      {log.rateLimitRemaining} remaining
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default APIKeyManager;