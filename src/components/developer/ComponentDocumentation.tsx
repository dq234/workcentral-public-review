
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Code, FileText, Settings, GitBranch } from 'lucide-react';

interface ComponentInfo {
  name: string;
  path: string;
  type: 'component' | 'hook' | 'service' | 'util';
  description: string;
  props?: string[];
  dependencies: string[];
  lastModified: string;
}

export const ComponentDocumentation: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');

  const components: ComponentInfo[] = [
    {
      name: 'UnifiedSalesHQ',
      path: 'src/modules/sales/pages/UnifiedSalesHQ.tsx',
      type: 'component',
      description: 'Main dashboard for unified sales and CRM system',
      props: [],
      dependencies: ['@/modules/sales/hooks', '@/components/ui'],
      lastModified: '2024-01-22'
    },
    {
      name: 'UnifiedCustomerManager',
      path: 'src/modules/sales/components/UnifiedCustomerManager.tsx',
      type: 'component',
      description: 'Centralized customer management component',
      props: ['viewMode', 'onCustomerSelect'],
      dependencies: ['@/modules/sales/hooks/useUnifiedCustomerData'],
      lastModified: '2024-01-22'
    },
    {
      name: 'useUnifiedCustomerData',
      path: 'src/modules/sales/hooks/useUnifiedCustomerData.ts',
      type: 'hook',
      description: 'Hook for managing unified customer data across sales and CRM',
      dependencies: ['@/integrations/supabase', '@/types/sales'],
      lastModified: '2024-01-22'
    },
    {
      name: 'SalesPipelineManager',
      path: 'src/modules/sales/components/SalesPipelineManager.tsx',
      type: 'component',
      description: 'Visual pipeline management with drag-and-drop functionality',
      props: ['pipelineId', 'viewMode', 'onStageChange'],
      dependencies: ['@/modules/sales/hooks/useSalesPipeline', '@hello-pangea/dnd'],
      lastModified: '2024-01-22'
    },
    {
      name: 'LeadScoringEngine',
      path: 'src/modules/sales/components/LeadScoringEngine.tsx',
      type: 'component',
      description: 'Automated lead qualification and scoring system',
      props: ['leadId', 'autoScore', 'onScoreUpdate'],
      dependencies: ['@/modules/sales/hooks/useLeadScoring'],
      lastModified: '2024-01-22'
    },
    {
      name: 'UnifiedSystemTest',
      path: 'src/components/test/UnifiedSystemTest.tsx',
      type: 'component',
      description: 'Comprehensive testing component for unified sales system',
      props: [],
      dependencies: ['@/modules/sales/hooks', '@/components/ui'],
      lastModified: '2024-01-22'
    },
    {
      name: 'SystemHealthCheck',
      path: 'src/components/test/SystemHealthCheck.tsx',
      type: 'component',
      description: 'Real-time system monitoring and health dashboard',
      props: [],
      dependencies: ['@/hooks/useAuth', 'lucide-react'],
      lastModified: '2024-01-22'
    },
    {
      name: 'MobileBookingFlow',
      path: 'src/components/booking/mobile/MobileBookingFlow.tsx',
      type: 'component',
      description: 'Mobile-optimized booking flow component',
      props: ['initialServiceId', 'initialLocation', 'onComplete'],
      dependencies: ['@/types/booking', '@/hooks/useWorkspaceData'],
      lastModified: '2024-01-15'
    },
    {
      name: 'useWorkspaceData',
      path: 'src/hooks/useWorkspaceData.ts',
      type: 'hook',
      description: 'Hook for managing workspace data and API calls',
      dependencies: ['@/types/location'],
      lastModified: '2024-01-15'
    },
    {
      name: 'AuthenticationGuard',
      path: 'src/components/auth/AuthenticationGuard.tsx',
      type: 'component',
      description: 'Handles authentication protection for routes',
      props: ['children', 'requireAuth', 'requiredRole'],
      dependencies: ['@/hooks/useAuth'],
      lastModified: '2024-01-15'
    }
  ];

  const filteredComponents = components.filter(component => {
    const matchesSearch = component.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         component.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || component.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Component Documentation</h1>
        <p className="text-muted-foreground">Explore and understand the application's components, hooks, and services</p>
      </div>

      <div className="mb-6 flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search components..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="px-3 py-2 border rounded-md"
        >
          <option value="all">All Types</option>
          <option value="component">Components</option>
          <option value="hook">Hooks</option>
          <option value="service">Services</option>
          <option value="util">Utils</option>
        </select>
      </div>

      <div className="grid gap-4">
        {filteredComponents.map((component) => (
          <Card key={component.name}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {component.type === 'component' && <Code className="h-5 w-5" />}
                  {component.type === 'hook' && <Settings className="h-5 w-5" />}
                  {component.type === 'service' && <GitBranch className="h-5 w-5" />}
                  {component.type === 'util' && <FileText className="h-5 w-5" />}
                  {component.name}
                </CardTitle>
                <Badge variant="outline">{component.type}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="overview">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="props">Props</TabsTrigger>
                  <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview" className="space-y-3">
                  <p className="text-sm text-muted-foreground">{component.description}</p>
                  <div className="text-xs font-mono bg-muted p-2 rounded">
                    {component.path}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Last modified: {component.lastModified}
                  </p>
                </TabsContent>
                
                <TabsContent value="props">
                  {component.props ? (
                    <div className="space-y-2">
                      {component.props.map((prop) => (
                        <Badge key={prop} variant="secondary">{prop}</Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No props documented</p>
                  )}
                </TabsContent>
                
                <TabsContent value="dependencies">
                  <div className="space-y-2">
                    {component.dependencies.map((dep) => (
                      <Badge key={dep} variant="outline">{dep}</Badge>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredComponents.length === 0 && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">No components found matching your criteria</p>
        </div>
      )}
    </div>
  );
};
