import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  MessageSquare, 
  Video, 
  Settings, 
  Check, 
  X, 
  Plus, 
  ExternalLink,
  Slack,
  Zap,
  Mail,
  Calendar,
  FileText,
  Users,
  Shield,
  Webhook
} from 'lucide-react';
import { toast } from 'sonner';

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  category: 'communication' | 'productivity' | 'storage' | 'automation';
  status: 'connected' | 'disconnected' | 'error';
  isEnabled: boolean;
  config: Record<string, any>;
  features: string[];
}

const IntegrationHub: React.FC = () => {
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: 'slack',
      name: 'Slack',
      description: 'Connect your Slack workspace for seamless team communication',
      icon: Slack,
      category: 'communication',
      status: 'disconnected',
      isEnabled: false,
      config: {},
      features: ['Message notifications', 'Status updates', 'File sharing', 'Bot commands']
    },
    {
      id: 'teams',
      name: 'Microsoft Teams',
      description: 'Integrate with Teams for video calls and collaboration',
      icon: MessageSquare,
      category: 'communication',
      status: 'disconnected',
      isEnabled: false,
      config: {},
      features: ['Video meetings', 'Chat integration', 'File collaboration', 'Calendar sync']
    },
    {
      id: 'zapier',
      name: 'Zapier',
      description: 'Automate workflows with 5000+ apps',
      icon: Zap,
      category: 'automation',
      status: 'disconnected',
      isEnabled: false,
      config: {},
      features: ['Workflow automation', 'Data sync', 'Trigger actions', 'Custom integrations']
    },
    {
      id: 'webhook',
      name: 'Custom Webhooks',
      description: 'Connect custom applications via webhooks',
      icon: Webhook,
      category: 'automation',
      status: 'disconnected',
      isEnabled: false,
      config: {},
      features: ['Real-time events', 'Custom endpoints', 'Data transformation', 'Error handling']
    }
  ]);

  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  const connectIntegration = async (integration: Integration) => {
    setIsConfiguring(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setIntegrations(prev => prev.map(int => 
        int.id === integration.id 
          ? { ...int, status: 'connected', isEnabled: true }
          : int
      ));
      
      toast.success(`${integration.name} connected successfully!`);
    } catch (error) {
      toast.error(`Failed to connect ${integration.name}`);
    } finally {
      setIsConfiguring(false);
    }
  };

  const disconnectIntegration = (integration: Integration) => {
    setIntegrations(prev => prev.map(int => 
      int.id === integration.id 
        ? { ...int, status: 'disconnected', isEnabled: false }
        : int
    ));
    toast.success(`${integration.name} disconnected`);
  };

  const toggleIntegration = (integration: Integration) => {
    setIntegrations(prev => prev.map(int => 
      int.id === integration.id 
        ? { ...int, isEnabled: !int.isEnabled }
        : int
    ));
  };

  const filteredIntegrations = integrations.filter(integration => 
    activeTab === 'all' || integration.category === activeTab
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'communication': return MessageSquare;
      case 'productivity': return FileText;
      case 'storage': return Users;
      case 'automation': return Zap;
      default: return Settings;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Integration Hub</h1>
          <p className="text-muted-foreground">
            Connect your favorite tools and automate workflows
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Custom Integration
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {integrations.filter(i => i.status === 'connected').length}
              </div>
              <div className="text-sm text-muted-foreground">Connected</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {integrations.filter(i => i.isEnabled).length}
              </div>
              <div className="text-sm text-muted-foreground">Active</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {integrations.filter(i => i.status === 'error').length}
              </div>
              <div className="text-sm text-muted-foreground">Errors</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold">
                {integrations.length}
              </div>
              <div className="text-sm text-muted-foreground">Available</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="communication">Communication</TabsTrigger>
          <TabsTrigger value="productivity">Productivity</TabsTrigger>
          <TabsTrigger value="storage">Storage</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredIntegrations.map((integration) => {
              const IconComponent = integration.icon;
              const CategoryIcon = getCategoryIcon(integration.category);
              
              return (
                <Card key={integration.id} className="relative">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <IconComponent className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{integration.name}</CardTitle>
                          <div className="flex items-center space-x-2 mt-1">
                            <CategoryIcon className="h-3 w-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground capitalize">
                              {integration.category}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(integration.status)}`} />
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      {integration.description}
                    </p>
                    
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Features</Label>
                      <div className="flex flex-wrap gap-1">
                        {integration.features.slice(0, 3).map((feature, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                        {integration.features.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{integration.features.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={integration.isEnabled}
                          onCheckedChange={() => toggleIntegration(integration)}
                          disabled={integration.status !== 'connected'}
                        />
                        <Label className="text-sm">
                          {integration.isEnabled ? 'Enabled' : 'Disabled'}
                        </Label>
                      </div>
                      
                      {integration.status === 'connected' ? (
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedIntegration(integration)}
                          >
                            <Settings className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => disconnectIntegration(integration)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => connectIntegration(integration)}
                          disabled={isConfiguring}
                        >
                          {isConfiguring ? (
                            'Connecting...'
                          ) : (
                            <>
                              <Plus className="h-4 w-4 mr-1" />
                              Connect
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {selectedIntegration && (
        <Card>
          <CardHeader>
            <CardTitle>Configure {selectedIntegration.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>API Key</Label>
                <Input type="password" placeholder="Enter API key" />
              </div>
              <div className="space-y-2">
                <Label>Webhook URL</Label>
                <Input placeholder="https://your-app.com/webhook" />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setSelectedIntegration(null)}>
                Cancel
              </Button>
              <Button>Save Configuration</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default IntegrationHub;