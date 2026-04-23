import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { 
  Shield, 
  Wifi, 
  Database, 
  Cloud, 
  Smartphone,
  Monitor,
  Key,
  Settings,
  CheckCircle,
  AlertCircle,
  Link,
  Webhook
} from 'lucide-react';

interface IntegrationConfig {
  id: string;
  name: string;
  type: 'access_control' | 'hr_system' | 'calendar' | 'communication' | 'security';
  status: 'connected' | 'disconnected' | 'error';
  endpoint?: string;
  apiKey?: string;
  webhookUrl?: string;
  settings: Record<string, any>;
}

export const ExternalIntegrations: React.FC = () => {
  const { toast } = useToast();
  const [integrations, setIntegrations] = useState<IntegrationConfig[]>([
    {
      id: 'door_access',
      name: 'Smart Door Access System',
      type: 'access_control',
      status: 'connected',
      endpoint: 'https://api.smartdoor.com/v1',
      settings: {
        autoUnlock: true,
        unlockDuration: 30,
        notifyOnAccess: true
      }
    },
    {
      id: 'badge_printer',
      name: 'Badge Printer System',
      type: 'access_control',
      status: 'connected',
      endpoint: 'http://192.168.1.100:8080',
      settings: {
        autoPrint: false,
        template: 'standard',
        includePhoto: true
      }
    },
    {
      id: 'hr_workday',
      name: 'Workday HR System',
      type: 'hr_system',
      status: 'disconnected',
      settings: {
        syncEmployees: false,
        syncVisitors: false
      }
    },
    {
      id: 'slack_notifications',
      name: 'Slack Notifications',
      type: 'communication',
      status: 'connected',
      webhookUrl: 'https://hooks.slack.com/services/...',
      settings: {
        notifyOnCheckin: true,
        notifyHost: true,
        channel: '#reception'
      }
    }
  ]);

  const [newIntegration, setNewIntegration] = useState({
    name: '',
    endpoint: '',
    apiKey: '',
    webhookUrl: ''
  });

  const testConnection = async (integration: IntegrationConfig) => {
    try {
      // Simulate API test
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setIntegrations(prev => 
        prev.map(item => 
          item.id === integration.id 
            ? { ...item, status: 'connected' as const }
            : item
        )
      );

      toast({
        title: "Connection Successful",
        description: `Successfully connected to ${integration.name}`,
      });
    } catch (error) {
      setIntegrations(prev => 
        prev.map(item => 
          item.id === integration.id 
            ? { ...item, status: 'error' as const }
            : item
        )
      );

      toast({
        title: "Connection Failed",
        description: `Failed to connect to ${integration.name}`,
        variant: "destructive",
      });
    }
  };

  const updateIntegrationSetting = (id: string, setting: string, value: any) => {
    setIntegrations(prev =>
      prev.map(item =>
        item.id === id
          ? { ...item, settings: { ...item.settings, [setting]: value } }
          : item
      )
    );
  };

  const addNewIntegration = () => {
    if (!newIntegration.name || !newIntegration.endpoint) {
      toast({
        title: "Error",
        description: "Please fill in required fields",
        variant: "destructive",
      });
      return;
    }

    const integration: IntegrationConfig = {
      id: Date.now().toString(),
      name: newIntegration.name,
      type: 'access_control',
      status: 'disconnected',
      endpoint: newIntegration.endpoint,
      apiKey: newIntegration.apiKey,
      webhookUrl: newIntegration.webhookUrl,
      settings: {}
    };

    setIntegrations(prev => [...prev, integration]);
    setNewIntegration({ name: '', endpoint: '', apiKey: '', webhookUrl: '' });

    toast({
      title: "Integration Added",
      description: "New integration has been added successfully",
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'access_control':
        return <Shield className="h-5 w-5" />;
      case 'hr_system':
        return <Database className="h-5 w-5" />;
      case 'communication':
        return <Smartphone className="h-5 w-5" />;
      case 'security':
        return <Monitor className="h-5 w-5" />;
      default:
        return <Cloud className="h-5 w-5" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">External Integrations</h2>
        <Button>
          <Link className="h-4 w-4 mr-2" />
          Add Integration
        </Button>
      </div>

      {/* System Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Access Control</p>
                <p className="text-2xl font-bold">2/2</p>
                <p className="text-xs text-green-600">Connected</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Database className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">HR Systems</p>
                <p className="text-2xl font-bold">0/1</p>
                <p className="text-xs text-red-600">Disconnected</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Smartphone className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Communications</p>
                <p className="text-2xl font-bold">1/1</p>
                <p className="text-xs text-green-600">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Monitor className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-muted-foreground">Security</p>
                <p className="text-2xl font-bold">0/0</p>
                <p className="text-xs text-gray-500">None</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Integration List */}
      <div className="space-y-4">
        {integrations.map((integration) => (
          <Card key={integration.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {getTypeIcon(integration.type)}
                  <div>
                    <CardTitle className="text-lg">{integration.name}</CardTitle>
                    <p className="text-sm text-muted-foreground capitalize">
                      {integration.type.replace('_', ' ')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusIcon(integration.status)}
                  <Badge variant={integration.status === 'connected' ? 'default' : 'secondary'}>
                    {integration.status}
                  </Badge>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => testConnection(integration)}
                  >
                    Test
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Connection Settings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {integration.endpoint && (
                  <div className="space-y-2">
                    <Label>Endpoint URL</Label>
                    <Input value={integration.endpoint} readOnly />
                  </div>
                )}
                {integration.webhookUrl && (
                  <div className="space-y-2">
                    <Label>Webhook URL</Label>
                    <Input value={integration.webhookUrl} readOnly />
                  </div>
                )}
              </div>

              {/* Integration-specific Settings */}
              <div className="border-t pt-4">
                <h4 className="font-medium mb-3">Settings</h4>
                <div className="space-y-3">
                  {Object.entries(integration.settings).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between">
                      <Label className="capitalize">
                        {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                      </Label>
                      {typeof value === 'boolean' ? (
                        <Switch
                          checked={value}
                          onCheckedChange={(checked) => 
                            updateIntegrationSetting(integration.id, key, checked)
                          }
                        />
                      ) : (
                        <Input
                          value={value}
                          onChange={(e) => 
                            updateIntegrationSetting(integration.id, key, e.target.value)
                          }
                          className="w-40"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add New Integration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Link className="h-5 w-5 mr-2" />
            Add New Integration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Integration Name</Label>
              <Input
                value={newIntegration.name}
                onChange={(e) => setNewIntegration({...newIntegration, name: e.target.value})}
                placeholder="e.g., Building Access System"
              />
            </div>
            <div className="space-y-2">
              <Label>Endpoint URL</Label>
              <Input
                value={newIntegration.endpoint}
                onChange={(e) => setNewIntegration({...newIntegration, endpoint: e.target.value})}
                placeholder="https://api.example.com/v1"
              />
            </div>
            <div className="space-y-2">
              <Label>API Key (Optional)</Label>
              <Input
                type="password"
                value={newIntegration.apiKey}
                onChange={(e) => setNewIntegration({...newIntegration, apiKey: e.target.value})}
                placeholder="Your API key"
              />
            </div>
            <div className="space-y-2">
              <Label>Webhook URL (Optional)</Label>
              <Input
                value={newIntegration.webhookUrl}
                onChange={(e) => setNewIntegration({...newIntegration, webhookUrl: e.target.value})}
                placeholder="https://your-webhook.com/endpoint"
              />
            </div>
          </div>
          <Button onClick={addNewIntegration}>
            <Link className="h-4 w-4 mr-2" />
            Add Integration
          </Button>
        </CardContent>
      </Card>

      {/* API Documentation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Webhook className="h-5 w-5 mr-2" />
            API Documentation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Visitor Check-in Webhook</h4>
              <div className="bg-muted p-3 rounded-lg">
                <code className="text-sm">
                  POST /webhook/visitor-checkin<br/>
                  {`{`}<br/>
                  &nbsp;&nbsp;"visitor_id": "uuid",<br/>
                  &nbsp;&nbsp;"visitor_name": "John Doe",<br/>
                  &nbsp;&nbsp;"host_name": "Jane Smith",<br/>
                  &nbsp;&nbsp;"purpose": "Meeting",<br/>
                  &nbsp;&nbsp;"timestamp": "2024-01-22T10:00:00Z"<br/>
                  {`}`}
                </code>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">Badge Creation API</h4>
              <div className="bg-muted p-3 rounded-lg">
                <code className="text-sm">
                  POST /api/badges/create<br/>
                  {`{`}<br/>
                  &nbsp;&nbsp;"visitor_id": "uuid",<br/>
                  &nbsp;&nbsp;"template": "standard",<br/>
                  &nbsp;&nbsp;"access_level": "visitor",<br/>
                  &nbsp;&nbsp;"valid_until": "2024-01-22T18:00:00Z"<br/>
                  {`}`}
                </code>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};