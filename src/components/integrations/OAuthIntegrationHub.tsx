import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Link, 
  CheckCircle, 
  AlertCircle, 
  Settings, 
  Plus,
  ExternalLink,
  Zap,
  Database,
  Mail,
  Calendar,
  FileText,
  Users
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface OAuthProvider {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  description: string;
  scopes: string[];
  status: 'connected' | 'disconnected' | 'error';
  connected_at?: string;
  permissions?: string[];
}

const OAuthIntegrationHub: React.FC = () => {
  const [providers, setProviders] = useState<OAuthProvider[]>([
    {
      id: 'google',
      name: 'Google Workspace',
      icon: Mail,
      description: 'Gmail, Calendar, Drive, and more Google services',
      scopes: ['email', 'calendar', 'drive'],
      status: 'connected',
      connected_at: '2024-01-15T10:30:00Z',
      permissions: ['read_email', 'manage_calendar', 'access_drive']
    },
    {
      id: 'microsoft',
      name: 'Microsoft 365',
      icon: Database,
      description: 'Outlook, Teams, OneDrive, and Office apps',
      scopes: ['email', 'calendar', 'files'],
      status: 'disconnected'
    },
    {
      id: 'salesforce',
      name: 'Salesforce',
      icon: Users,
      description: 'CRM data, leads, and sales automation',
      scopes: ['contacts', 'leads', 'opportunities'],
      status: 'connected',
      connected_at: '2024-01-10T14:20:00Z'
    },
    {
      id: 'slack',
      name: 'Slack',
      icon: Zap,
      description: 'Team communication and notifications',
      scopes: ['channels', 'messages', 'users'],
      status: 'error'
    }
  ]);

  const connectProvider = async (providerId: string) => {
    try {
      // Simulate OAuth flow
      const authUrl = `https://oauth.example.com/${providerId}/authorize?client_id=your_client_id&redirect_uri=${encodeURIComponent(window.location.origin)}/oauth/callback&scope=read write&response_type=code`;
      
      // In real app, open OAuth popup or redirect
      window.open(authUrl, 'oauth', 'width=500,height=600');
      
      // Simulate successful connection
      setTimeout(() => {
        setProviders(prev => prev.map(provider => 
          provider.id === providerId 
            ? { ...provider, status: 'connected', connected_at: new Date().toISOString() }
            : provider
        ));
        toast.success(`${providers.find(p => p.id === providerId)?.name} connected successfully`);
      }, 2000);
      
    } catch (error) {
      toast.error('Failed to connect provider');
    }
  };

  const disconnectProvider = (providerId: string) => {
    setProviders(prev => prev.map(provider => 
      provider.id === providerId 
        ? { ...provider, status: 'disconnected', connected_at: undefined, permissions: undefined }
        : provider
    ));
    toast.success('Provider disconnected');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Link className="h-5 w-5 text-primary" />
          OAuth Integration Hub
        </CardTitle>
        <CardDescription>
          Seamless third-party app connections with secure OAuth 2.0 authentication
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4">
          {providers.map((provider) => {
            const Icon = provider.icon;
            return (
              <Card key={provider.id} className="relative">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Icon className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <h4 className="font-medium">{provider.name}</h4>
                        <p className="text-sm text-muted-foreground">{provider.description}</p>
                        {provider.connected_at && (
                          <p className="text-xs text-muted-foreground">
                            Connected {new Date(provider.connected_at).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Badge 
                        variant={
                          provider.status === 'connected' ? 'default' : 
                          provider.status === 'error' ? 'destructive' : 'secondary'
                        }
                        className="flex items-center gap-1"
                      >
                        {provider.status === 'connected' && <CheckCircle className="h-3 w-3" />}
                        {provider.status === 'error' && <AlertCircle className="h-3 w-3" />}
                        {provider.status}
                      </Badge>
                      
                      {provider.status === 'connected' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => disconnectProvider(provider.id)}
                        >
                          Disconnect
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => connectProvider(provider.id)}
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Connect
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  {provider.permissions && (
                    <div className="mt-3 pt-3 border-t">
                      <p className="text-xs font-medium mb-2">Permissions:</p>
                      <div className="flex flex-wrap gap-1">
                        {provider.permissions.map((permission) => (
                          <Badge key={permission} variant="outline" className="text-xs">
                            {permission}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default OAuthIntegrationHub;