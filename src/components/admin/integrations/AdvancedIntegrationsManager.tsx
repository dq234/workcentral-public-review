
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Filter, RefreshCw } from 'lucide-react';
import IntegrationCard from './IntegrationCard';
import IntegrationConfigDialog from './IntegrationConfigDialog';
import { toast } from 'sonner';

const AdvancedIntegrationsManager: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [configDialog, setConfigDialog] = useState<{
    open: boolean;
    integration: any;
  }>({
    open: false,
    integration: null
  });

  const [integrations, setIntegrations] = useState([
    {
      id: 'stripe',
      name: 'Stripe',
      description: 'Payment processing and subscription management',
      category: 'payments',
      status: 'connected' as const,
      enabled: true,
      lastSync: '2 hours ago'
    },
    {
      id: 'salesforce',
      name: 'Salesforce CRM',
      description: 'Customer relationship management integration',
      category: 'crm',
      status: 'connected' as const,
      enabled: true,
      lastSync: '1 hour ago'
    },
    {
      id: 'mailchimp',
      name: 'Mailchimp',
      description: 'Email marketing and automation',
      category: 'marketing',
      status: 'disconnected' as const,
      enabled: false
    },
    {
      id: 'slack',
      name: 'Slack',
      description: 'Team communication and notifications',
      category: 'communication',
      status: 'connected' as const,
      enabled: true,
      lastSync: '30 minutes ago'
    },
    {
      id: 'zapier',
      name: 'Zapier',
      description: 'Workflow automation between apps',
      category: 'automation',
      status: 'error' as const,
      enabled: false
    },
    {
      id: 'analytics',
      name: 'Google Analytics',
      description: 'Web analytics and reporting',
      category: 'analytics',
      status: 'connected' as const,
      enabled: true,
      lastSync: '15 minutes ago'
    }
  ]);

  const categories = [
    { value: 'all', label: 'All Categories', count: integrations.length },
    { value: 'payments', label: 'Payments', count: integrations.filter(i => i.category === 'payments').length },
    { value: 'crm', label: 'CRM', count: integrations.filter(i => i.category === 'crm').length },
    { value: 'marketing', label: 'Marketing', count: integrations.filter(i => i.category === 'marketing').length },
    { value: 'communication', label: 'Communication', count: integrations.filter(i => i.category === 'communication').length },
    { value: 'automation', label: 'Automation', count: integrations.filter(i => i.category === 'automation').length },
    { value: 'analytics', label: 'Analytics', count: integrations.filter(i => i.category === 'analytics').length }
  ];

  const handleToggleIntegration = (id: string, enabled: boolean) => {
    setIntegrations(prev => prev.map(integration => 
      integration.id === id ? { ...integration, enabled } : integration
    ));
    const integration = integrations.find(i => i.id === id);
    toast.success(`${integration?.name} ${enabled ? 'enabled' : 'disabled'}`);
  };

  const handleConfigureIntegration = (id: string) => {
    const integration = integrations.find(i => i.id === id);
    if (integration) {
      setConfigDialog({
        open: true,
        integration
      });
    }
  };

  const handleSaveConfig = (config: any) => {
    console.log('Saving integration config:', config);
    // In a real app, this would save to the backend
  };

  const handleSyncAll = () => {
    toast.success('Syncing all active integrations...');
    // Simulate sync
    setTimeout(() => {
      setIntegrations(prev => prev.map(integration => 
        integration.status === 'connected' 
          ? { ...integration, lastSync: 'Just now' }
          : integration
      ));
      toast.success('All integrations synced successfully');
    }, 2000);
  };

  const filteredIntegrations = integrations.filter(integration => {
    const matchesSearch = integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         integration.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || integration.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const connectedCount = integrations.filter(i => i.status === 'connected').length;
  const activeCount = integrations.filter(i => i.enabled).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Advanced Integrations</h2>
          <p className="text-muted-foreground">
            Manage third-party integrations and data flows
          </p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={handleSyncAll}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Sync All
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Integration
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{connectedCount}</div>
            <p className="text-sm text-muted-foreground">Connected</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{activeCount}</div>
            <p className="text-sm text-muted-foreground">Active</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{integrations.length}</div>
            <p className="text-sm text-muted-foreground">Total Available</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Integration Management</CardTitle>
              <CardDescription>
                Configure and monitor your third-party integrations
              </CardDescription>
            </div>
            <div className="flex space-x-2">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search integrations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid grid-cols-7 mb-6">
              {categories.map(category => (
                <TabsTrigger key={category.value} value={category.value} className="text-xs">
                  {category.label}
                  <Badge variant="secondary" className="ml-2">
                    {category.count}
                  </Badge>
                </TabsTrigger>
              ))}
            </TabsList>
            
            <TabsContent value={selectedCategory} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredIntegrations.map(integration => (
                  <IntegrationCard
                    key={integration.id}
                    integration={integration}
                    onToggle={handleToggleIntegration}
                    onConfigure={handleConfigureIntegration}
                  />
                ))}
              </div>
              
              {filteredIntegrations.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No integrations found</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <IntegrationConfigDialog
        open={configDialog.open}
        onOpenChange={(open) => setConfigDialog({ ...configDialog, open })}
        integration={configDialog.integration}
        onSave={handleSaveConfig}
      />
    </div>
  );
};

export default AdvancedIntegrationsManager;
