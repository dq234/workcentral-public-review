import React from 'react';
import ReceptionLayout from './ReceptionLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Zap, Settings, CheckCircle, XCircle, Link, Calendar, Mail, Smartphone } from 'lucide-react';

const ReceptionIntegrationsPage: React.FC = () => {
  const integrations = [
    {
      name: 'Microsoft Outlook',
      description: 'Sync visitor appointments with Outlook calendar',
      status: 'connected',
      icon: Calendar,
      type: 'calendar'
    },
    {
      name: 'Slack',
      description: 'Send visitor notifications to Slack channels',
      status: 'connected',
      icon: Smartphone,
      type: 'notification'
    },
    {
      name: 'Active Directory',
      description: 'Sync employee data for host management',
      status: 'connected',
      icon: Settings,
      type: 'identity'
    },
    {
      name: 'Email Gateway',
      description: 'Automated email notifications and confirmations',
      status: 'connected',
      icon: Mail,
      type: 'email'
    },
    {
      name: 'Google Calendar',
      description: 'Sync with Google Calendar for scheduling',
      status: 'disconnected',
      icon: Calendar,
      type: 'calendar'
    },
    {
      name: 'Badge Printer API',
      description: 'Connect to badge printing systems',
      status: 'connected',
      icon: Settings,
      type: 'hardware'
    }
  ];

  const getStatusIcon = (status: string) => {
    return status === 'connected' ? CheckCircle : XCircle;
  };

  const getStatusColor = (status: string) => {
    return status === 'connected' ? 'text-green-600' : 'text-red-600';
  };

  return (
    <ReceptionLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Integrations</h1>
            <p className="text-muted-foreground">Connect external systems and services</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Configure
            </Button>
            <Button size="sm">
              <Link className="h-4 w-4 mr-2" />
              Add Integration
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Zap className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Integrations</p>
                  <p className="text-2xl font-bold">{integrations.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Connected</p>
                  <p className="text-2xl font-bold">
                    {integrations.filter(i => i.status === 'connected').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <XCircle className="h-8 w-8 text-red-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Disconnected</p>
                  <p className="text-2xl font-bold">
                    {integrations.filter(i => i.status === 'disconnected').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Settings className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Health Score</p>
                  <p className="text-2xl font-bold">95%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Available Integrations</CardTitle>
              <CardDescription>Manage your external system connections</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {integrations.map((integration, index) => {
                  const StatusIcon = getStatusIcon(integration.status);
                  const IconComponent = integration.icon;
                  
                  return (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-muted rounded-lg">
                          <IconComponent className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="font-medium">{integration.name}</p>
                          <p className="text-sm text-muted-foreground">{integration.description}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {integration.type}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <StatusIcon className={`h-5 w-5 ${getStatusColor(integration.status)}`} />
                          <span className="text-sm font-medium capitalize">
                            {integration.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch defaultChecked={integration.status === 'connected'} />
                          <Button variant="outline" size="sm">
                            <Settings className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Integration Health</CardTitle>
              <CardDescription>Monitor the health and performance of your integrations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">Calendar Sync</p>
                    <Badge variant="default">Healthy</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">Last sync: 2 minutes ago</p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">Email Notifications</p>
                    <Badge variant="default">Healthy</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">Last sent: 5 minutes ago</p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">Badge Printer</p>
                    <Badge variant="secondary">Idle</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">Ready for printing</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ReceptionLayout>
  );
};

export default ReceptionIntegrationsPage;