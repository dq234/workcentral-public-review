import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Shield, 
  Key, 
  Users, 
  Settings, 
  Check, 
  X, 
  Copy,
  ExternalLink,
  AlertTriangle,
  Lock,
  Globe,
  Building,
  UserCheck
} from 'lucide-react';
import { toast } from 'sonner';

interface SSOProvider {
  id: string;
  name: string;
  type: 'saml' | 'oidc' | 'oauth2';
  status: 'active' | 'inactive' | 'error';
  userCount: number;
  lastSync: string;
  config: {
    entityId?: string;
    ssoUrl?: string;
    certificate?: string;
    clientId?: string;
    clientSecret?: string;
    domain?: string;
  };
}

const SSOConfiguration: React.FC = () => {
  const [providers, setProviders] = useState<SSOProvider[]>([
    {
      id: 'azure-ad',
      name: 'Azure Active Directory',
      type: 'oidc',
      status: 'active',
      userCount: 245,
      lastSync: '2024-01-20T10:30:00Z',
      config: {
        clientId: 'app-client-id-123',
        domain: 'company.onmicrosoft.com'
      }
    },
    {
      id: 'okta',
      name: 'Okta',
      type: 'saml',
      status: 'inactive',
      userCount: 0,
      lastSync: '',
      config: {}
    },
    {
      id: 'google-workspace',
      name: 'Google Workspace',
      type: 'oauth2',
      status: 'error',
      userCount: 12,
      lastSync: '2024-01-19T15:45:00Z',
      config: {
        clientId: 'google-client-123',
        domain: 'company.com'
      }
    }
  ]);

  const [selectedProvider, setSelectedProvider] = useState<SSOProvider | null>(null);
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [activeTab, setActiveTab] = useState('providers');

  // Security settings
  const [securitySettings, setSecuritySettings] = useState({
    enforceSSO: false,
    allowLocalAccounts: true,
    sessionTimeout: 480, // minutes
    requireMFA: false,
    autoProvisionUsers: true,
    syncGroups: true,
    debugMode: false
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case 'error': return <Badge variant="destructive">Error</Badge>;
      default: return <Badge variant="secondary">Inactive</Badge>;
    }
  };

  const saveProvider = () => {
    if (!selectedProvider) return;
    
    setIsConfiguring(true);
    setTimeout(() => {
      setProviders(prev => prev.map(p => 
        p.id === selectedProvider.id ? selectedProvider : p
      ));
      setSelectedProvider(null);
      setIsConfiguring(false);
      toast.success('SSO provider configuration saved');
    }, 1500);
  };

  const testConnection = () => {
    toast.success('Connection test successful');
  };

  const syncUsers = (provider: SSOProvider) => {
    toast.success(`Starting user sync for ${provider.name}`);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">SSO & Enterprise Authentication</h1>
          <p className="text-muted-foreground">
            Configure single sign-on and enterprise authentication settings
          </p>
        </div>
        <Button>
          <Shield className="h-4 w-4 mr-2" />
          Security Dashboard
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {providers.filter(p => p.status === 'active').length}
              </div>
              <div className="text-sm text-muted-foreground">Active Providers</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {providers.reduce((sum, p) => sum + p.userCount, 0)}
              </div>
              <div className="text-sm text-muted-foreground">SSO Users</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {providers.filter(p => p.status === 'error').length}
              </div>
              <div className="text-sm text-muted-foreground">Issues</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold">
                {securitySettings.enforceSSO ? '100%' : '85%'}
              </div>
              <div className="text-sm text-muted-foreground">Security Score</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="providers">SSO Providers</TabsTrigger>
          <TabsTrigger value="security">Security Settings</TabsTrigger>
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="audit">Audit Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="providers" className="space-y-6">
          <div className="grid gap-6">
            {providers.map((provider) => (
              <Card key={provider.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Shield className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="flex items-center space-x-2">
                          <span>{provider.name}</span>
                          {getStatusBadge(provider.status)}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {provider.type.toUpperCase()} • {provider.userCount} users
                        </p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => syncUsers(provider)}
                      >
                        <Users className="h-4 w-4 mr-1" />
                        Sync Users
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedProvider(provider)}
                      >
                        <Settings className="h-4 w-4 mr-1" />
                        Configure
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">Status</Label>
                      <div className="flex items-center space-x-2 mt-1">
                        <div className={`w-2 h-2 rounded-full ${getStatusColor(provider.status)}`} />
                        <span className="text-sm capitalize">{provider.status}</span>
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Last Sync</Label>
                      <p className="text-sm mt-1">
                        {provider.lastSync ? new Date(provider.lastSync).toLocaleDateString() : 'Never'}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Domain</Label>
                      <p className="text-sm mt-1">{provider.config.domain || 'Not configured'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Policies</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Enforce SSO</Label>
                      <p className="text-xs text-muted-foreground">
                        Require all users to authenticate via SSO
                      </p>
                    </div>
                    <Switch
                      checked={securitySettings.enforceSSO}
                      onCheckedChange={(checked) => 
                        setSecuritySettings(prev => ({ ...prev, enforceSSO: checked }))
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Allow Local Accounts</Label>
                      <p className="text-xs text-muted-foreground">
                        Allow users to sign in with local credentials
                      </p>
                    </div>
                    <Switch
                      checked={securitySettings.allowLocalAccounts}
                      onCheckedChange={(checked) => 
                        setSecuritySettings(prev => ({ ...prev, allowLocalAccounts: checked }))
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Require MFA</Label>
                      <p className="text-xs text-muted-foreground">
                        Require multi-factor authentication
                      </p>
                    </div>
                    <Switch
                      checked={securitySettings.requireMFA}
                      onCheckedChange={(checked) => 
                        setSecuritySettings(prev => ({ ...prev, requireMFA: checked }))
                      }
                    />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto-provision Users</Label>
                      <p className="text-xs text-muted-foreground">
                        Automatically create accounts for new SSO users
                      </p>
                    </div>
                    <Switch
                      checked={securitySettings.autoProvisionUsers}
                      onCheckedChange={(checked) => 
                        setSecuritySettings(prev => ({ ...prev, autoProvisionUsers: checked }))
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Sync Groups</Label>
                      <p className="text-xs text-muted-foreground">
                        Synchronize user groups from identity provider
                      </p>
                    </div>
                    <Switch
                      checked={securitySettings.syncGroups}
                      onCheckedChange={(checked) => 
                        setSecuritySettings(prev => ({ ...prev, syncGroups: checked }))
                      }
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Session Timeout (minutes)</Label>
                    <Input
                      type="number"
                      value={securitySettings.sessionTimeout}
                      onChange={(e) => 
                        setSecuritySettings(prev => ({ 
                          ...prev, 
                          sessionTimeout: parseInt(e.target.value) 
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end">
                <Button>Save Security Settings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>User Provisioning</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">User Management Dashboard</h3>
                <p className="text-muted-foreground mb-4">
                  Advanced user provisioning and management features being enhanced
                </p>
                <Button variant="outline">
                  View User Directory
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Audit Logs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Shield className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Audit Trail</h3>
                <p className="text-muted-foreground mb-4">
                  Comprehensive security audit logging and monitoring being enhanced
                </p>
                <Button variant="outline">
                  View Security Logs
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {selectedProvider && (
        <Card>
          <CardHeader>
            <CardTitle>Configure {selectedProvider.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {selectedProvider.type === 'saml' && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Entity ID</Label>
                  <div className="flex space-x-2">
                    <Input
                      value={selectedProvider.config.entityId || ''}
                      onChange={(e) => setSelectedProvider(prev => prev ? {
                        ...prev,
                        config: { ...prev.config, entityId: e.target.value }
                      } : null)}
                      placeholder="https://company.okta.com/exampleid"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(selectedProvider.config.entityId || '')}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>SSO URL</Label>
                  <Input
                    value={selectedProvider.config.ssoUrl || ''}
                    onChange={(e) => setSelectedProvider(prev => prev ? {
                      ...prev,
                      config: { ...prev.config, ssoUrl: e.target.value }
                    } : null)}
                    placeholder="https://company.okta.com/app/exampleapp/sso/saml"
                  />
                </div>
              </div>
            )}
            
            {selectedProvider.type === 'oidc' && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Client ID</Label>
                  <Input
                    value={selectedProvider.config.clientId || ''}
                    onChange={(e) => setSelectedProvider(prev => prev ? {
                      ...prev,
                      config: { ...prev.config, clientId: e.target.value }
                    } : null)}
                    placeholder="azure-client-id"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Client Secret</Label>
                  <Input
                    type="password"
                    value={selectedProvider.config.clientSecret || ''}
                    onChange={(e) => setSelectedProvider(prev => prev ? {
                      ...prev,
                      config: { ...prev.config, clientSecret: e.target.value }
                    } : null)}
                    placeholder="••••••••"
                  />
                </div>
              </div>
            )}
            
            <div className="flex justify-between">
              <div className="flex space-x-2">
                <Button variant="outline" onClick={testConnection}>
                  Test Connection
                </Button>
                <Button variant="outline" onClick={() => setSelectedProvider(null)}>
                  Cancel
                </Button>
              </div>
              <Button onClick={saveProvider} disabled={isConfiguring}>
                {isConfiguring ? 'Saving...' : 'Save Configuration'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SSOConfiguration;