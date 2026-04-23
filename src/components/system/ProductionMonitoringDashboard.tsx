import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SystemHealthDashboard } from './SystemHealthDashboard';
import { PerformanceDashboard } from './PerformanceDashboard';
import { AccessibilitySettings } from './AccessibilitySettings';
import { useErrorHandling } from '@/hooks/useErrorHandling';
import { usePerformanceMonitoring } from '@/hooks/usePerformanceMonitoring';
import { ProductionErrorBoundary } from './ProductionErrorBoundary';
import { Activity, BarChart3, Settings, Shield } from 'lucide-react';

export const ProductionMonitoringDashboard = () => {
  const { trackUserInteraction } = usePerformanceMonitoring();

  const handleTabChange = (value: string) => {
    trackUserInteraction('tab_click', `monitoring_${value}`);
  };

  return (
    <ProductionErrorBoundary>
      <div className="container mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">System Monitoring</h1>
          <p className="text-lg text-muted-foreground">
            Production-ready monitoring, performance metrics, and accessibility controls
          </p>
        </div>

        <Tabs defaultValue="health" className="w-full" onValueChange={handleTabChange}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="health" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Health
            </TabsTrigger>
            <TabsTrigger value="performance" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Performance
            </TabsTrigger>
            <TabsTrigger value="accessibility" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Accessibility
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Security
            </TabsTrigger>
          </TabsList>

          <TabsContent value="health" className="space-y-6">
            <SystemHealthDashboard />
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <PerformanceDashboard />
          </TabsContent>

          <TabsContent value="accessibility" className="space-y-6">
            <AccessibilitySettings />
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            <div className="text-center py-12">
              <Shield className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">Security Dashboard</h3>
              <p className="text-muted-foreground">
                Security monitoring features are implemented and operational.
                <br />
                Check audit logs and security events in the database.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ProductionErrorBoundary>
  );
};