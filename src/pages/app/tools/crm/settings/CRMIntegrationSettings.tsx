import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { supabase } from '@/integrations/supabase/client';
import { 
  AlertCircle, 
  ExternalLink, 
  Link, 
  RefreshCw, 
  Settings, 
  Check, 
  Copy,
  Server,
  Mail,
  Globe
} from 'lucide-react';
import { toast } from 'sonner';

interface Integration {
  connected: boolean;
  apiKey?: string;
  lastSync: string | null;
  webhookUrl?: string;
  settings?: Record<string, any>;
}

interface IntegrationSettings {
  zapier: Integration;
  email: Integration;
  webforms: Integration;
  api: Integration;
}

const CRMIntegrationSettings: React.FC = () => {
  const [activeTab, setActiveTab] = useState("general");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [integrations, setIntegrations] = useState<IntegrationSettings>({
    zapier: {
      connected: false,
      apiKey: "",
      webhookUrl: "https://hooks.zapier.com/hooks/catch/custom-webhook-url",
      lastSync: null
    },
    email: {
      connected: true,
      lastSync: "2 hours ago"
    },
    webforms: {
      connected: true,
      lastSync: "5 hours ago"
    },
    api: {
      connected: false,
      apiKey: "",
      lastSync: null
    }
  });
  
  useEffect(() => {
    const fetchIntegrations = async () => {
      try {
        setIsLoading(true);
        
        const { data: workspaceId } = await supabase.auth.getSession();
        if (!workspaceId) return;
        
        setTimeout(() => {
          setIsLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching integration settings:', error);
        toast.error('Failed to load integration settings');
        setIsLoading(false);
      }
    };
    
    fetchIntegrations();
  }, []);

  const generateApiKey = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let apiKey = '';
    for (let i = 0; i < 32; i++) {
      apiKey += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return apiKey;
  };

  const handleConnect = (integration: string) => {
    setIsSaving(true);
    
    if ((integration === 'zapier' || integration === 'api') && !integrations[integration as keyof IntegrationSettings].apiKey) {
      const newApiKey = generateApiKey();
      setIntegrations(prev => ({
        ...prev,
        [integration]: {
          ...prev[integration as keyof IntegrationSettings],
          apiKey: newApiKey
        }
      }));
    }
    
    setTimeout(() => {
      setIntegrations(prev => ({
        ...prev,
        [integration]: {
          ...prev[integration as keyof IntegrationSettings],
          connected: true,
          lastSync: new Date().toISOString()
        }
      }));
      
      setIsSaving(false);
      toast.success(`Connected to ${integration} successfully!`);
    }, 1000);
  };

  const handleDisconnect = (integration: string) => {
    setIsSaving(true);
    
    setTimeout(() => {
      setIntegrations(prev => ({
        ...prev,
        [integration]: {
          ...prev[integration as keyof IntegrationSettings],
          connected: false
        }
      }));
      
      setIsSaving(false);
      toast.info(`Disconnected from ${integration}`);
    }, 1000);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const resetApiKey = (integration: string) => {
    const newApiKey = generateApiKey();
    setIntegrations(prev => ({
      ...prev,
      [integration]: {
        ...prev[integration as keyof IntegrationSettings],
        apiKey: newApiKey
      }
    }));
    toast.success('API key reset successfully');
  };

  const saveWebhookUrl = (integration: string, url: string) => {
    setIsSaving(true);
    
    setTimeout(() => {
      setIntegrations(prev => ({
        ...prev,
        [integration]: {
          ...prev[integration as keyof IntegrationSettings],
          webhookUrl: url
        }
      }));
      
      setIsSaving(false);
      toast.success('Webhook URL saved');
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">CRM Integrations</h2>
          <p className="text-muted-foreground">Connect your CRM with other services and platforms</p>
        </div>
        
        <Button variant="outline" disabled={isLoading} onClick={() => toast.info('Settings refreshed')}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <Tabs defaultValue={activeTab} className="space-y-4" onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="zapier">Zapier</TabsTrigger>
          <TabsTrigger value="email">Email Integration</TabsTrigger>
          <TabsTrigger value="webforms">Web Forms</TabsTrigger>
          <TabsTrigger value="api">API Access</TabsTrigger>
        </TabsList>
        
        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Connected Services</CardTitle>
              <CardDescription>Manage your CRM integrations and connections</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <div className="py-8 flex items-center justify-center">
                  <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="grid gap-4">
                  {Object.entries(integrations).map(([key, integration]) => (
                    <div key={key} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="bg-muted w-10 h-10 rounded-md flex items-center justify-center">
                          {key === 'zapier' && <Link className="h-5 w-5" />}
                          {key === 'email' && <Mail className="h-5 w-5" />}
                          {key === 'webforms' && <Globe className="h-5 w-5" />}
                          {key === 'api' && <Server className="h-5 w-5" />}
                        </div>
                        <div>
                          <h3 className="font-medium capitalize">{key}</h3>
                          <p className="text-sm text-muted-foreground">
                            {integration.connected 
                              ? `Last synced: ${integration.lastSync ? new Date(integration.lastSync).toLocaleString() : 'Never'}` 
                              : 'Not connected'}
                          </p>
                        </div>
                      </div>
                      <Button 
                        variant={integration.connected ? "outline" : "default"} 
                        size="sm"
                        disabled={isSaving}
                        onClick={() => integration.connected 
                          ? handleDisconnect(key) 
                          : handleConnect(key)
                        }
                      >
                        {isSaving ? (
                          <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                        ) : null}
                        {integration.connected ? 'Disconnect' : 'Connect'}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="zapier" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Zapier Integration</CardTitle>
              <CardDescription>Connect your CRM with thousands of apps via Zapier</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert variant="default" className="mb-4">
                <AlertTitle className="text-amber-500 flex items-center">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  API Configuration Required
                </AlertTitle>
                <AlertDescription>
                  This integration is required for lead scoring functionality.
                </AlertDescription>
              </Alert>
              
              <div className="space-y-6">
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="apiKey">API Key</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input 
                        type="password" 
                        id="apiKey"
                        placeholder="••••••••••••••••" 
                        value={integrations.zapier.apiKey || ''} 
                        disabled={integrations.zapier.connected || isLoading}
                        onChange={(e) => setIntegrations(prev => ({
                          ...prev,
                          zapier: {
                            ...prev.zapier,
                            apiKey: e.target.value
                          }
                        }))}
                      />
                      {integrations.zapier.apiKey && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="absolute right-0 top-0 h-full"
                          onClick={() => copyToClipboard(integrations.zapier.apiKey || '')}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    {integrations.zapier.connected ? (
                      <Button
                        variant="outline"
                        onClick={() => handleDisconnect('zapier')}
                        disabled={isSaving}
                      >
                        {isSaving ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : null}
                        Disconnect
                      </Button>
                    ) : (
                      <Button
                        disabled={!integrations.zapier.apiKey || isLoading || isSaving}
                        onClick={() => handleConnect('zapier')}
                      >
                        {isSaving ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : null}
                        Connect
                      </Button>
                    )}
                  </div>
                  
                  {!integrations.zapier.connected && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-fit mt-2"
                      onClick={() => resetApiKey('zapier')}
                      disabled={isLoading}
                    >
                      Generate New Key
                    </Button>
                  )}
                </div>
                
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="webhookUrl">Webhook URL (Optional)</Label>
                  <div className="flex gap-2">
                    <Input 
                      type="text" 
                      id="webhookUrl"
                      placeholder="https://hooks.zapier.com/your-webhook-url" 
                      value={integrations.zapier.webhookUrl || ''} 
                      onChange={(e) => setIntegrations(prev => ({
                        ...prev,
                        zapier: {
                          ...prev.zapier,
                          webhookUrl: e.target.value
                        }
                      }))}
                    />
                    <Button
                      onClick={() => saveWebhookUrl('zapier', integrations.zapier.webhookUrl || '')}
                      disabled={!integrations.zapier.webhookUrl || isSaving}
                    >
                      {isSaving ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : null}
                      Save
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    If you have a Zapier webhook, enter it here to receive CRM events
                  </p>
                </div>
                
                {integrations.zapier.connected && (
                  <div className="p-4 border rounded-md bg-muted/50">
                    <div className="flex items-center mb-2">
                      <Check className="h-4 w-4 text-green-500 mr-2" />
                      <p className="font-medium">Connected to Zapier</p>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      Your CRM is successfully connected to Zapier. You can now create Zaps to automate your workflow.
                    </p>
                    
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <a href="https://zapier.com/app/dashboard" target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Open Zapier Dashboard
                        </a>
                      </Button>
                      
                      <Button variant="outline" size="sm">
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Test Connection
                      </Button>
                    </div>
                  </div>
                )}
                
                <div className="space-y-3 mt-4">
                  <h3 className="font-medium">Available Triggers</h3>
                  <div className="grid gap-2">
                    <div className="flex justify-between items-center p-2 border rounded">
                      <div>
                        <p className="font-medium">New Contact</p>
                        <p className="text-sm text-muted-foreground">Triggered when a new contact is created</p>
                      </div>
                      <Switch checked={true} disabled={!integrations.zapier.connected} />
                    </div>
                    
                    <div className="flex justify-between items-center p-2 border rounded">
                      <div>
                        <p className="font-medium">Contact Updated</p>
                        <p className="text-sm text-muted-foreground">Triggered when a contact is updated</p>
                      </div>
                      <Switch checked={true} disabled={!integrations.zapier.connected} />
                    </div>
                    
                    <div className="flex justify-between items-center p-2 border rounded">
                      <div>
                        <p className="font-medium">New Deal</p>
                        <p className="text-sm text-muted-foreground">Triggered when a new deal is created</p>
                      </div>
                      <Switch checked={true} disabled={!integrations.zapier.connected} />
                    </div>
                    
                    <div className="flex justify-between items-center p-2 border rounded">
                      <div>
                        <p className="font-medium">Deal Stage Changed</p>
                        <p className="text-sm text-muted-foreground">Triggered when a deal changes stage</p>
                      </div>
                      <Switch checked={false} disabled={!integrations.zapier.connected} />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Email Integration</CardTitle>
              <CardDescription>Sync emails with your CRM</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Email Sync</AlertTitle>
                  <AlertDescription>
                    Connect your email account to automatically log email conversations with your contacts.
                  </AlertDescription>
                </Alert>
                
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="bg-muted w-10 h-10 rounded-md flex items-center justify-center">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-medium">WorkCentral Email</h3>
                      <p className="text-sm text-muted-foreground">
                        {integrations.email.connected 
                          ? `Last synced: ${integrations.email.lastSync}` 
                          : 'Not connected'}
                      </p>
                    </div>
                  </div>
                  <Badge variant={integrations.email.connected ? "default" : "outline"}>
                    {integrations.email.connected ? 'Connected' : 'Disconnected'}
                  </Badge>
                </div>
                
                <div className="space-y-3">
                  <h3 className="font-medium">Email Sync Settings</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="sync-emails">Sync email conversations</Label>
                        <p className="text-sm text-muted-foreground">
                          Automatically log emails with your contacts
                        </p>
                      </div>
                      <Switch id="sync-emails" checked={integrations.email.connected} />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="auto-associate">Auto-associate emails</Label>
                        <p className="text-sm text-muted-foreground">
                          Associate emails with contacts based on email address
                        </p>
                      </div>
                      <Switch id="auto-associate" checked disabled={!integrations.email.connected} />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="email-templates">Enable email templates</Label>
                        <p className="text-sm text-muted-foreground">
                          Use CRM templates in your email client
                        </p>
                      </div>
                      <Switch id="email-templates" checked={false} disabled={!integrations.email.connected} />
                    </div>
                  </div>
                </div>
                
                <Button 
                  variant={integrations.email.connected ? "outline" : "default"}
                  disabled={isSaving}
                  onClick={() => integrations.email.connected 
                    ? handleDisconnect('email')
                    : handleConnect('email')
                  }
                >
                  {isSaving ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : null}
                  {integrations.email.connected ? 'Disconnect' : 'Connect Email'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="webforms" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Web Forms Integration</CardTitle>
              <CardDescription>Capture leads from your website</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Web Forms</AlertTitle>
                  <AlertDescription>
                    Create forms to embed on your website that automatically create contacts in your CRM.
                  </AlertDescription>
                </Alert>
                
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="bg-muted w-10 h-10 rounded-md flex items-center justify-center">
                      <Globe className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-medium">Web Forms</h3>
                      <p className="text-sm text-muted-foreground">
                        {integrations.webforms.connected 
                          ? `Last synced: ${integrations.webforms.lastSync}` 
                          : 'Not connected'}
                      </p>
                    </div>
                  </div>
                  <Badge variant={integrations.webforms.connected ? "default" : "outline"}>
                    {integrations.webforms.connected ? 'Connected' : 'Disconnected'}
                  </Badge>
                </div>
                
                {integrations.webforms.connected && (
                  <div className="space-y-4 p-4 border rounded">
                    <h3 className="font-medium">Active Forms</h3>
                    
                    <div className="divide-y">
                      <div className="py-3 flex justify-between items-center">
                        <div>
                          <p className="font-medium">Contact Form</p>
                          <p className="text-sm text-muted-foreground">Submissions: 24</p>
                        </div>
                        <Button variant="outline" size="sm">Edit Form</Button>
                      </div>
                      
                      <div className="py-3 flex justify-between items-center">
                        <div>
                          <p className="font-medium">Newsletter Signup</p>
                          <p className="text-sm text-muted-foreground">Submissions: 156</p>
                        </div>
                        <Button variant="outline" size="sm">Edit Form</Button>
                      </div>
                    </div>
                    
                    <Button>Create New Form</Button>
                  </div>
                )}
                
                <Button 
                  variant={integrations.webforms.connected ? "outline" : "default"}
                  disabled={isSaving}
                  onClick={() => integrations.webforms.connected 
                    ? handleDisconnect('webforms')
                    : handleConnect('webforms')
                  }
                >
                  {isSaving ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : null}
                  {integrations.webforms.connected ? 'Disconnect' : 'Enable Web Forms'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>API Access</CardTitle>
              <CardDescription>Manage API keys and access for developers</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert variant="default" className="mb-4">
                <AlertTitle className="text-amber-500 flex items-center">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  API Configuration Required
                </AlertTitle>
                <AlertDescription>
                  This integration is required for lead scoring functionality.
                </AlertDescription>
              </Alert>
              
              <div className="space-y-6">
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="apiAccessKey">API Key</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input 
                        type="password" 
                        id="apiAccessKey"
                        placeholder="••••••••••••••••" 
                        value={integrations.api.apiKey || ''} 
                        disabled={integrations.api.connected || isLoading}
                        onChange={(e) => setIntegrations(prev => ({
                          ...prev,
                          api: {
                            ...prev.api,
                            apiKey: e.target.value
                          }
                        }))}
                      />
                      {integrations.api.apiKey && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="absolute right-0 top-0 h-full"
                          onClick={() => copyToClipboard(integrations.api.apiKey || '')}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    {integrations.api.connected ? (
                      <Button
                        variant="outline"
                        onClick={() => handleDisconnect('api')}
                        disabled={isSaving}
                      >
                        {isSaving ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : null}
                        Revoke
                      </Button>
                    ) : (
                      <Button
                        onClick={() => handleConnect('api')}
                        disabled={isSaving}
                      >
                        {isSaving ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : null}
                        Generate Key
                      </Button>
                    )}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h3 className="font-medium">API Endpoint Reference</h3>
                  <div className="bg-muted p-3 rounded text-sm font-mono overflow-x-auto">
                    <p>GET https://api.example.com/v1/crm/contacts</p>
                    <p>GET https://api.example.com/v1/crm/deals</p>
                    <p>POST https://api.example.com/v1/crm/contacts</p>
                    <p>PUT https://api.example.com/v1/crm/contacts/:id</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    See the <a href="#" className="text-primary underline">API documentation</a> for more details.
                  </p>
                </div>
                
                <div className="space-y-3">
                  <h3 className="font-medium">Rate Limits</h3>
                  <div className="grid gap-2">
                    <div className="flex justify-between">
                      <span>Requests per minute</span>
                      <span className="font-medium">60</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Requests per day</span>
                      <span className="font-medium">10,000</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CRMIntegrationSettings;
