
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ComponentDocumentation } from '@/components/developer/ComponentDocumentation';
import { SystemHealth } from '@/components/developer/SystemHealth';
import { CodeMetrics } from '@/components/developer/CodeMetrics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Code, Activity, BarChart3, FileText } from 'lucide-react';

const DeveloperDashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Developer Dashboard</h1>
          <p className="text-muted-foreground text-lg">
            Comprehensive tools for application development, monitoring, and documentation
          </p>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="w-full flex md:grid md:grid-cols-4 gap-1 p-1">
            <TabsTrigger value="overview" className="flex-shrink-0 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="components" className="flex-shrink-0 flex items-center gap-2">
              <Code className="h-4 w-4" />
              <span className="hidden sm:inline">Components</span>
            </TabsTrigger>
            <TabsTrigger value="health" className="flex-shrink-0 flex items-center gap-2">
              <Activity className="h-4 w-4" />
              <span className="hidden sm:inline">Health</span>
            </TabsTrigger>
            <TabsTrigger value="metrics" className="flex-shrink-0 flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Metrics</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Code className="h-5 w-5" />
                    Component Library
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Browse and understand all components, hooks, and services in the application.
                  </p>
                  <div className="text-2xl font-bold">89 Components</div>
                  <div className="text-sm text-muted-foreground">23 Hooks, 15 Services</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    System Health
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Monitor application health, performance, and service status in real-time.
                  </p>
                  <div className="text-2xl font-bold text-green-600">Healthy</div>
                  <div className="text-sm text-muted-foreground">All systems operational</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Code Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Analyze codebase structure, quality metrics, and complexity patterns.
                  </p>
                  <div className="text-2xl font-bold">15.4K</div>
                  <div className="text-sm text-muted-foreground">Lines of code, 78% coverage</div>
                </CardContent>
              </Card>
            </div>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 border rounded-lg text-center hover:bg-muted/50 cursor-pointer">
                    <Code className="h-8 w-8 mx-auto mb-2" />
                    <p className="font-medium">Browse Components</p>
                    <p className="text-xs text-muted-foreground">Explore component library</p>
                  </div>
                  <div className="p-4 border rounded-lg text-center hover:bg-muted/50 cursor-pointer">
                    <Activity className="h-8 w-8 mx-auto mb-2" />
                    <p className="font-medium">Check Health</p>
                    <p className="text-xs text-muted-foreground">System status overview</p>
                  </div>
                  <div className="p-4 border rounded-lg text-center hover:bg-muted/50 cursor-pointer">
                    <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                    <p className="font-medium">View Metrics</p>
                    <p className="text-xs text-muted-foreground">Code quality analysis</p>
                  </div>
                  <div className="p-4 border rounded-lg text-center hover:bg-muted/50 cursor-pointer">
                    <FileText className="h-8 w-8 mx-auto mb-2" />
                    <p className="font-medium">Documentation</p>
                    <p className="text-xs text-muted-foreground">API and usage docs</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="components">
            <ComponentDocumentation />
          </TabsContent>

          <TabsContent value="health">
            <SystemHealth />
          </TabsContent>

          <TabsContent value="metrics">
            <CodeMetrics />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default DeveloperDashboard;
