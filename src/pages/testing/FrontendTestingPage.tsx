import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  TestTube2, 
  Database, 
  Monitor, 
  Users, 
  FileText,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import MigrationTestingCenter from '@/components/testing/MigrationTestingCenter';
import ZohoDataValidator from '@/components/testing/ZohoDataValidator';

const FrontendTestingPage: React.FC = () => {
  const [activeFeature, setActiveFeature] = useState<string | null>(null);

  const testingFeatures = [
    {
      id: 'migration_flow',
      title: 'Migration Flow Testing',
      description: 'End-to-end testing of the complete migration process from UI to backend',
      icon: Database,
      status: 'ready',
      component: MigrationTestingCenter
    },
    {
      id: 'data_validation',
      title: 'Data Validation Testing',
      description: 'Comprehensive validation of Zoho data quality and compliance',
      icon: CheckCircle2,
      status: 'ready',
      component: ZohoDataValidator
    },
    {
      id: 'ui_responsiveness',
      title: 'UI Responsiveness Testing',
      description: 'Test interface responsiveness and real-time updates',
      icon: Monitor,
      status: 'pending',
      component: null
    },
    {
      id: 'user_acceptance',
      title: 'User Acceptance Testing',
      description: 'Real-world testing scenarios with actual Zoho data',
      icon: Users,
      status: 'pending',
      component: null
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ready': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'pending': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'running': return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
      default: return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready': return 'text-green-600 bg-green-50 border-green-200';
      case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'running': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="container mx-auto py-8">
      <Helmet>
        <title>Frontend Integration & User Testing | WorkCentral</title>
        <meta name="description" content="Comprehensive testing environment for frontend integration and user acceptance testing" />
      </Helmet>

      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Frontend Integration & User Testing</h1>
        <p className="text-muted-foreground">
          Comprehensive testing environment for Zoho migration and system integration validation
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="migration">Migration Testing</TabsTrigger>
          <TabsTrigger value="validation">Data Validation</TabsTrigger>
          <TabsTrigger value="integration">Integration Tests</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TestTube2 className="h-5 w-5 text-primary" />
                  Testing Environment Status
                </CardTitle>
                <CardDescription>
                  Current status of testing components and available features
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {testingFeatures.map((feature) => {
                    const Icon = feature.icon;
                    return (
                      <Card key={feature.id} className="relative">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <Icon className="h-8 w-8 text-muted-foreground" />
                              <div>
                                <h4 className="font-medium">{feature.title}</h4>
                                <p className="text-sm text-muted-foreground">
                                  {feature.description}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <Badge 
                                variant="outline" 
                                className={`flex items-center gap-1 ${getStatusColor(feature.status)}`}
                              >
                                {getStatusIcon(feature.status)}
                                {feature.status}
                              </Badge>
                              {feature.component && feature.status === 'ready' && (
                                <Button
                                  size="sm"
                                  onClick={() => setActiveFeature(feature.id)}
                                  variant={activeFeature === feature.id ? "default" : "outline"}
                                >
                                  {activeFeature === feature.id ? 'Active' : 'Launch'}
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Database className="h-8 w-8 text-blue-500" />
                    <div>
                      <p className="text-sm text-muted-foreground">Migration Jobs</p>
                      <p className="text-2xl font-bold">12</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-8 w-8 text-green-500" />
                    <div>
                      <p className="text-sm text-muted-foreground">Success Rate</p>
                      <p className="text-2xl font-bold">94%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="h-8 w-8 text-purple-500" />
                    <div>
                      <p className="text-sm text-muted-foreground">Tests Passed</p>
                      <p className="text-2xl font-bold">47/50</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Testing Checklist</CardTitle>
                <CardDescription>
                  Key testing areas for comprehensive system validation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { item: 'Migration flow UI to backend connectivity', status: 'completed' },
                    { item: 'Real-time job status updates', status: 'completed' },
                    { item: 'Data validation and error handling', status: 'completed' },
                    { item: 'Bulk import processing performance', status: 'in_progress' },
                    { item: 'User acceptance testing with real data', status: 'pending' },
                    { item: 'Error recovery and retry mechanisms', status: 'pending' },
                    { item: 'Cross-browser compatibility', status: 'pending' },
                    { item: 'Mobile responsiveness testing', status: 'pending' }
                  ].map((test, index) => (
                    <div key={index} className="flex items-center gap-3">
                      {test.status === 'completed' && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                      {test.status === 'in_progress' && <RefreshCw className="h-4 w-4 text-blue-500" />}
                      {test.status === 'pending' && <AlertTriangle className="h-4 w-4 text-yellow-500" />}
                      <span className={test.status === 'completed' ? 'line-through text-muted-foreground' : ''}>
                        {test.item}
                      </span>
                      <Badge variant="outline" className={getStatusColor(test.status)}>
                        {test.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="migration">
          <MigrationTestingCenter />
        </TabsContent>

        <TabsContent value="validation">
          <ZohoDataValidator />
        </TabsContent>

        <TabsContent value="integration" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Integration Test Suite</CardTitle>
              <CardDescription>
                Comprehensive integration testing for system components
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <div className="p-4 border border-dashed border-muted-foreground/50 rounded-lg text-center">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h3 className="font-medium mb-2">Integration Tests In Development</h3>
                  <p className="text-sm text-muted-foreground">
                    Advanced integration testing suite with API endpoint validation, 
                    database connectivity tests, and system health monitoring.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FrontendTestingPage;