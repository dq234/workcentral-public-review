
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Building2, 
  Database, 
  Cloud, 
  Shield, 
  Zap, 
  Settings, 
  CheckCircle, 
  AlertCircle,
  ExternalLink,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';

interface EnterpriseIntegration {
  id: string;
  name: string;
  category: 'erp' | 'crm' | 'analytics' | 'security' | 'communication' | 'storage';
  description: string;
  status: 'connected' | 'available' | 'configuring';
  features: string[];
  pricing: string;
  icon: React.ReactNode;
}

const EnterpriseIntegrations: React.FC = () => {
  const [integrations, setIntegrations] = useState<EnterpriseIntegration[]>([
    {
      id: 'sap',
      name: 'SAP ERP',
      category: 'erp',
      description: 'Enterprise resource planning integration',
      status: 'connected',
      features: ['Financial Management', 'HR Integration', 'Supply Chain'],
      pricing: 'Enterprise',
      icon: <Building2 className="h-6 w-6" />
    },
    {
      id: 'salesforce-enterprise',
      name: 'Salesforce Enterprise',
      category: 'crm',
      description: 'Advanced CRM with enterprise features',
      status: 'available',
      features: ['Advanced Analytics', 'Custom Objects', 'API Access'],
      pricing: '$300/month',
      icon: <Database className="h-6 w-6" />
    },
    {
      id: 'azure-ad',
      name: 'Azure Active Directory',
      category: 'security',
      description: 'Enterprise identity and access management',
      status: 'connected',
      features: ['SSO', 'Multi-factor Auth', 'Conditional Access'],
      pricing: 'Included',
      icon: <Shield className="h-6 w-6" />
    },
    {
      id: 'aws-s3',
      name: 'AWS S3 Enterprise',
      category: 'storage',
      description: 'Scalable cloud storage solution',
      status: 'configuring',
      features: ['Unlimited Storage', 'Backup & Recovery', 'Compliance'],
      pricing: '$0.02/GB',
      icon: <Cloud className="h-6 w-6" />
    },
    {
      id: 'tableau',
      name: 'Tableau',
      category: 'analytics',
      description: 'Advanced business intelligence platform',
      status: 'available',
      features: ['Advanced Visualizations', 'Real-time Data', 'Collaboration'],
      pricing: '$75/user/month',
      icon: <Zap className="h-6 w-6" />
    }
  ]);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { value: 'all', label: 'All Integrations', count: integrations.length },
    { value: 'erp', label: 'ERP Systems', count: integrations.filter(i => i.category === 'erp').length },
    { value: 'crm', label: 'CRM Platforms', count: integrations.filter(i => i.category === 'crm').length },
    { value: 'security', label: 'Security & Identity', count: integrations.filter(i => i.category === 'security').length },
    { value: 'analytics', label: 'Analytics & BI', count: integrations.filter(i => i.category === 'analytics').length },
    { value: 'storage', label: 'Cloud Storage', count: integrations.filter(i => i.category === 'storage').length }
  ];

  const handleConnect = (id: string) => {
    setIntegrations(prev => prev.map(integration => 
      integration.id === id 
        ? { ...integration, status: 'configuring' }
        : integration
    ));
    toast.success('Integration connection initiated');
  };

  const handleDisconnect = (id: string) => {
    setIntegrations(prev => prev.map(integration => 
      integration.id === id 
        ? { ...integration, status: 'available' }
        : integration
    ));
    toast.success('Integration disconnected');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'configuring':
        return <Settings className="h-4 w-4 text-yellow-600 animate-spin" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'bg-green-100 text-green-800';
      case 'configuring':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredIntegrations = selectedCategory === 'all' 
    ? integrations 
    : integrations.filter(i => i.category === selectedCategory);

  const connectedCount = integrations.filter(i => i.status === 'connected').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Enterprise Integrations</h2>
          <p className="text-muted-foreground">
            Connect with enterprise-grade systems and platforms
          </p>
        </div>
        <Button>
          <RefreshCw className="h-4 w-4 mr-2" />
          Sync All
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{connectedCount}</div>
            <p className="text-sm text-muted-foreground">Connected</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{integrations.length}</div>
            <p className="text-sm text-muted-foreground">Available</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">99.9%</div>
            <p className="text-sm text-muted-foreground">Uptime</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">2.3M</div>
            <p className="text-sm text-muted-foreground">API Calls/Month</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="grid grid-cols-6">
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredIntegrations.map(integration => (
              <Card key={integration.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        {integration.icon}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{integration.name}</CardTitle>
                        <Badge className={getStatusColor(integration.status)}>
                          {getStatusIcon(integration.status)}
                          <span className="ml-1 capitalize">{integration.status}</span>
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <CardDescription>{integration.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium mb-2">Features:</p>
                      <div className="flex flex-wrap gap-1">
                        {integration.features.map(feature => (
                          <Badge key={feature} variant="outline" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">{integration.pricing}</span>
                      <div className="flex space-x-2">
                        {integration.status === 'connected' ? (
                          <>
                            <Button size="sm" variant="outline">
                              <Settings className="h-3 w-3 mr-1" />
                              Configure
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleDisconnect(integration.id)}
                            >
                              Disconnect
                            </Button>
                          </>
                        ) : (
                          <Button 
                            size="sm"
                            onClick={() => handleConnect(integration.id)}
                            disabled={integration.status === 'configuring'}
                          >
                            {integration.status === 'configuring' ? 'Connecting...' : 'Connect'}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnterpriseIntegrations;
