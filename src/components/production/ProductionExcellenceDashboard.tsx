import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SecurityHardeningPanel } from './SecurityHardeningPanel';
import { PerformanceOptimizationPanel } from './PerformanceOptimizationPanel';
import { AnalyticsIntegrationPanel } from './AnalyticsIntegrationPanel';
import { ProductionMonitoringPanel } from './ProductionMonitoringPanel';
import { TestingFrameworkPanel } from './TestingFrameworkPanel';
import { ProductionReadinessChecklist } from './ProductionReadinessChecklist';
import { ProductionReadinessValidator } from './ProductionReadinessValidator';
import { AIOptimizationPanel } from './AIOptimizationPanel';
import { DeploymentPipelinePanel } from './DeploymentPipelinePanel';
import { Shield, Zap, BarChart3, Monitor, TestTube, CheckSquare, Brain, Rocket } from 'lucide-react';

export const ProductionExcellenceDashboard = () => {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Production Excellence & Scale</h1>
        <p className="text-lg text-muted-foreground">
          Enterprise-grade security, performance optimization, and monitoring infrastructure
        </p>
      </div>

      <Tabs defaultValue="security" className="w-full">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="performance" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Performance
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="monitoring" className="flex items-center gap-2">
            <Monitor className="h-4 w-4" />
            Monitoring
          </TabsTrigger>
          <TabsTrigger value="testing" className="flex items-center gap-2">
            <TestTube className="h-4 w-4" />
            Testing
          </TabsTrigger>
          <TabsTrigger value="checklist" className="flex items-center gap-2">
            <CheckSquare className="h-4 w-4" />
            Readiness
          </TabsTrigger>
          <TabsTrigger value="ai" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            AI Optimize
          </TabsTrigger>
          <TabsTrigger value="deployment" className="flex items-center gap-2">
            <Rocket className="h-4 w-4" />
            Deploy
          </TabsTrigger>
        </TabsList>

        <TabsContent value="security" className="space-y-6">
          <SecurityHardeningPanel />
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <PerformanceOptimizationPanel />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <AnalyticsIntegrationPanel />
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          <ProductionMonitoringPanel />
        </TabsContent>

        <TabsContent value="testing" className="space-y-6">
          <TestingFrameworkPanel />
        </TabsContent>

        <TabsContent value="checklist" className="space-y-6">
          <ProductionReadinessChecklist />
          <ProductionReadinessValidator />
        </TabsContent>

        <TabsContent value="ai" className="space-y-6">
          <AIOptimizationPanel />
        </TabsContent>

        <TabsContent value="deployment" className="space-y-6">
          <DeploymentPipelinePanel />
        </TabsContent>
      </Tabs>
    </div>
  );
};