
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { 
  Building2, 
  Chrome, 
  Github, 
  Mail, 
  Shield, 
  Users,
  ExternalLink,
  Settings
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface SSOProvider {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  isConnected: boolean;
  isEnterprise?: boolean;
}

export const SSOProviders: React.FC = () => {
  const { user } = useAuth();
  const [providers, setProviders] = useState<SSOProvider[]>([
    {
      id: 'google',
      name: 'Google Workspace',
      icon: <Chrome className="h-5 w-5" />,
      description: 'Sign in with your Google Workspace account',
      isConnected: false
    },
    {
      id: 'github',
      name: 'GitHub',
      icon: <Github className="h-5 w-5" />,
      description: 'Sign in with your GitHub account',
      isConnected: false
    },
    {
      id: 'microsoft',
      name: 'Microsoft 365',
      icon: <Building2 className="h-5 w-5" />,
      description: 'Sign in with your Microsoft 365 account',
      isConnected: false,
      isEnterprise: true
    },
    {
      id: 'okta',
      name: 'Okta',
      icon: <Shield className="h-5 w-5" />,
      description: 'Enterprise identity management',
      isConnected: false,
      isEnterprise: true
    },
    {
      id: 'saml',
      name: 'SAML 2.0',
      icon: <Users className="h-5 w-5" />,
      description: 'Custom SAML 2.0 identity provider',
      isConnected: false,
      isEnterprise: true
    }
  ]);

  const [isLoading, setIsLoading] = useState<string | null>(null);

  const handleConnectProvider = async (providerId: string) => {
    setIsLoading(providerId);
    try {
      // Redirect to OAuth flow
      window.location.href = `/api/auth/oauth/${providerId}?redirect_uri=${encodeURIComponent(window.location.origin)}/auth/callback`;
    } catch (error) {
      toast.error(`Failed to connect ${providerId}`);
      setIsLoading(null);
    }
  };

  const handleDisconnectProvider = async (providerId: string) => {
    setIsLoading(providerId);
    try {
      const response = await fetch(`/api/auth/oauth/${providerId}/disconnect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        setProviders(prev => prev.map(p => 
          p.id === providerId ? { ...p, isConnected: false } : p
        ));
        toast.success(`${providerId} disconnected`);
      } else {
        throw new Error('Failed to disconnect');
      }
    } catch (error) {
      toast.error(`Failed to disconnect ${providerId}`);
    } finally {
      setIsLoading(null);
    }
  };

  const enterpriseProviders = providers.filter(p => p.isEnterprise);
  const standardProviders = providers.filter(p => !p.isEnterprise);

  return (
    <div className="space-y-6">
      {/* Standard OAuth Providers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Social Sign-in Providers
          </CardTitle>
          <CardDescription>
            Connect social accounts for easier sign-in
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {standardProviders.map((provider) => (
            <div key={provider.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                {provider.icon}
                <div>
                  <h3 className="font-medium">{provider.name}</h3>
                  <p className="text-sm text-muted-foreground">{provider.description}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Badge variant={provider.isConnected ? 'default' : 'secondary'}>
                  {provider.isConnected ? 'Connected' : 'Not Connected'}
                </Badge>
                
                <Button
                  variant={provider.isConnected ? 'outline' : 'default'}
                  size="sm"
                  onClick={() => provider.isConnected 
                    ? handleDisconnectProvider(provider.id)
                    : handleConnectProvider(provider.id)
                  }
                  disabled={isLoading === provider.id}
                >
                  {isLoading === provider.id 
                    ? 'Processing...'
                    : provider.isConnected 
                      ? 'Disconnect' 
                      : 'Connect'
                  }
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Enterprise SSO Providers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Enterprise SSO
            <Badge variant="secondary">Enterprise</Badge>
          </CardTitle>
          <CardDescription>
            Enterprise-grade single sign-on solutions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {enterpriseProviders.map((provider) => (
            <div key={provider.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                {provider.icon}
                <div>
                  <h3 className="font-medium">{provider.name}</h3>
                  <p className="text-sm text-muted-foreground">{provider.description}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Badge variant={provider.isConnected ? 'default' : 'secondary'}>
                  {provider.isConnected ? 'Connected' : 'Available'}
                </Badge>
                
                {provider.isConnected ? (
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Settings className="h-3 w-3 mr-1" />
                      Configure
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDisconnectProvider(provider.id)}
                      disabled={isLoading === provider.id}
                    >
                      Disconnect
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => handleConnectProvider(provider.id)}
                    disabled={isLoading === provider.id}
                  >
                    <ExternalLink className="h-3 w-3 mr-1" />
                    Setup
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* SSO Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>SSO Configuration</CardTitle>
          <CardDescription>
            Advanced configuration for enterprise SSO
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium">Automatic Account Provisioning</h4>
              <p className="text-sm text-muted-foreground">
                Automatically create accounts for new SSO users
              </p>
              <Switch defaultChecked />
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">Force SSO Login</h4>
              <p className="text-sm text-muted-foreground">
                Require SSO authentication for all users
              </p>
              <Switch />
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">Just-in-Time Provisioning</h4>
              <p className="text-sm text-muted-foreground">
                Create user accounts on first SSO login
              </p>
              <Switch defaultChecked />
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">Attribute Mapping</h4>
              <p className="text-sm text-muted-foreground">
                Map SSO attributes to user profile fields
              </p>
              <Button variant="outline" size="sm">
                Configure
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
