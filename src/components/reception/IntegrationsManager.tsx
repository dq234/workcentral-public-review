import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Mail, 
  MessageSquare, 
  Phone, 
  Slack, 
  TestTube, 
  Settings,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { useIntegrationConfigs } from '@/hooks/useIntegrationConfigs';
import { useToast } from '@/hooks/use-toast';

interface IntegrationsManagerProps {
  workspaceId: string;
}

export function IntegrationsManager({ workspaceId }: IntegrationsManagerProps) {
  const { configs, loading, updateConfig, testIntegration, isEnabled } = useIntegrationConfigs(workspaceId);
  const [testingChannel, setTestingChannel] = useState<string | null>(null);
  const { toast } = useToast();

  const integrations = [
    {
      id: 'email',
      name: 'Email Notifications',
      description: 'Send email notifications to hosts when visitors arrive',
      icon: Mail,
      fields: [
        { key: 'testEmail', label: 'Test Email Address', type: 'email', placeholder: 'test@example.com' }
      ]
    },
    {
      id: 'sms',
      name: 'SMS Notifications',
      description: 'Send SMS notifications via Twilio',
      icon: Phone,
      fields: [
        { key: 'testPhone', label: 'Test Phone Number', type: 'tel', placeholder: '+1234567890' }
      ]
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp Notifications',
      description: 'Send WhatsApp messages via Twilio',
      icon: MessageSquare,
      fields: [
        { key: 'testPhone', label: 'Test WhatsApp Number', type: 'tel', placeholder: '+1234567890' }
      ]
    },
    {
      id: 'slack',
      name: 'Slack Notifications',
      description: 'Send notifications to Slack channels',
      icon: Slack,
      fields: [
        { key: 'webhookUrl', label: 'Slack Webhook URL', type: 'url', placeholder: 'https://hooks.slack.com/...' },
        { key: 'channel', label: 'Default Channel', type: 'text', placeholder: '#general' }
      ]
    }
  ];

  const handleToggle = async (channel: string, enabled: boolean) => {
    try {
      const existingConfig = configs.find(c => c.channel === channel);
      await updateConfig(channel, enabled, existingConfig?.settings || {});
    } catch (error) {
      console.error('Error toggling integration:', error);
    }
  };

  const handleSettingsUpdate = async (channel: string, settings: Record<string, any>) => {
    try {
      await updateConfig(channel, isEnabled(channel), settings);
    } catch (error) {
      console.error('Error updating settings:', error);
    }
  };

  const handleTest = async (channel: string) => {
    setTestingChannel(channel);
    try {
      await testIntegration(channel);
    } catch (error) {
      console.error('Test failed:', error);
    } finally {
      setTestingChannel(null);
    }
  };

  const getStatusBadge = (channel: string) => {
    const enabled = isEnabled(channel);
    return (
      <Badge variant={enabled ? "default" : "secondary"} className="ml-2">
        {enabled ? (
          <>
            <CheckCircle className="h-3 w-3 mr-1" />
            Enabled
          </>
        ) : (
          <>
            <XCircle className="h-3 w-3 mr-1" />
            Disabled
          </>
        )}
      </Badge>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Integration Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-muted rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Integration Settings
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Configure notification channels for visitor arrivals
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="email" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            {integrations.map((integration) => (
              <TabsTrigger key={integration.id} value={integration.id} className="flex items-center gap-1">
                <integration.icon className="h-4 w-4" />
                {integration.name.split(' ')[0]}
              </TabsTrigger>
            ))}
          </TabsList>

          {integrations.map((integration) => {
            const config = configs.find(c => c.channel === integration.id);
            const IconComponent = integration.icon;
            
            return (
              <TabsContent key={integration.id} value={integration.id} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <IconComponent className="h-5 w-5" />
                    <div>
                      <h3 className="font-medium">{integration.name}</h3>
                      <p className="text-sm text-muted-foreground">{integration.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(integration.id)}
                    <Switch
                      checked={isEnabled(integration.id)}
                      onCheckedChange={(enabled) => handleToggle(integration.id, enabled)}
                    />
                  </div>
                </div>

                <Separator />

                {isEnabled(integration.id) && (
                  <div className="space-y-4">
                    <h4 className="font-medium flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Configuration
                    </h4>
                    
                    <div className="grid gap-4">
                      {integration.fields.map((field) => (
                        <div key={field.key} className="space-y-2">
                          <Label htmlFor={`${integration.id}-${field.key}`}>
                            {field.label}
                          </Label>
                          <Input
                            id={`${integration.id}-${field.key}`}
                            type={field.type}
                            placeholder={field.placeholder}
                            defaultValue={config?.settings?.[field.key] || ''}
                            onBlur={(e) => {
                              const newSettings = { 
                                ...config?.settings, 
                                [field.key]: e.target.value 
                              };
                              handleSettingsUpdate(integration.id, newSettings);
                            }}
                          />
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleTest(integration.id)}
                        disabled={testingChannel === integration.id}
                        className="flex items-center gap-2"
                      >
                        <TestTube className="h-4 w-4" />
                        {testingChannel === integration.id ? 'Testing...' : 'Test Integration'}
                      </Button>
                    </div>
                  </div>
                )}

                {!isEnabled(integration.id) && (
                  <div className="flex items-center gap-2 p-4 bg-muted rounded-lg">
                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      Enable this integration to configure settings
                    </span>
                  </div>
                )}
              </TabsContent>
            );
          })}
        </Tabs>
      </CardContent>
    </Card>
  );
}