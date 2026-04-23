
import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoadingPage } from "@/components/loading/LoadingPage";
import { useSalesforce } from './salesforce/hooks/useSalesforce';
import { useSalesforceData } from './salesforce/hooks/useSalesforceData';
import SalesMetrics from './salesforce/components/SalesMetrics';
import SalesForecast from './salesforce/components/SalesForecast';
import SalesStatsCards from './salesforce/components/SalesStatsCards';
import { SalesChart } from './salesforce/components/SalesChart';
import { SalesRepTable } from './salesforce/components/SalesRepTable';
import SalesPerformance from './salesforce/components/SalesPerformance';
import EnhancedSalesMarketingDashboard from './salesforce/components/EnhancedSalesMarketingDashboard';
import LeadManagement from './salesforce/components/LeadManagement';
import DealPipeline from './salesforce/components/DealPipeline';
import SalesActivities from './salesforce/components/SalesActivities';
import CRMDashboard from './salesforce/components/CRMDashboard';

const SalesForceTool = () => {
  const { salesReps, salesStats, salesByPeriod, forecastData, isLoading } = useSalesforce();
  const { leads, deals, activities, isLoading: isLoadingCRM } = useSalesforceData();
  const [activeTab, setActiveTab] = useState("overview");

  if (isLoading || isLoadingCRM) {
    return <LoadingPage />;
  }

  // Transform the forecast data to match the expected format
  const transformedForecastData = forecastData.map(item => ({
    period: item.month || "Unknown",
    target: item.target || 0,
    forecast: item.forecast || 0,
    actual: item.actual || 0
  }));

  // Transform the sales data to match the expected format
  const transformedSalesData = salesByPeriod.map(item => ({
    name: item.period,
    revenue: item.revenue || 0,
    target: item.targetValue || 0,
  }));

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">Sales Dashboard</h1>
          <p className="text-muted-foreground">Track performance and manage your sales pipeline.</p>
        </div>
      </div>

      <Tabs defaultValue="dashboard" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-10 max-w-full mx-auto overflow-x-auto">
          <TabsTrigger value="dashboard" className="text-xs">AI Dashboard</TabsTrigger>
          <TabsTrigger value="leads" className="text-xs">Leads</TabsTrigger>
          <TabsTrigger value="pipeline" className="text-xs">Pipeline</TabsTrigger>
          <TabsTrigger value="activities" className="text-xs">Activities</TabsTrigger>
          <TabsTrigger value="reps" className="text-xs">Sales Reps</TabsTrigger>
          <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
          <TabsTrigger value="metrics" className="text-xs">Metrics</TabsTrigger>
          <TabsTrigger value="forecast" className="text-xs">Forecast</TabsTrigger>
          <TabsTrigger value="performance" className="text-xs">Performance</TabsTrigger>
          <TabsTrigger value="team" className="text-xs">Team Mgmt</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          <CRMDashboard />
        </TabsContent>

        <TabsContent value="leads" className="space-y-6">
          <LeadManagement leads={leads} />
        </TabsContent>

        <TabsContent value="pipeline" className="space-y-6">
          <DealPipeline deals={deals} />
        </TabsContent>

        <TabsContent value="activities" className="space-y-6">
          <SalesActivities activities={activities} />
        </TabsContent>

        <TabsContent value="overview" className="space-y-6">
          <SalesStatsCards stats={salesStats} />
          
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue by Month</CardTitle>
              </CardHeader>
              <CardContent>
                <SalesChart data={transformedSalesData} />
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Sales Forecast</CardTitle>
              </CardHeader>
              <CardContent>
                <SalesForecast />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="metrics" className="space-y-6">
          <SalesMetrics />
        </TabsContent>

        <TabsContent value="reps" className="space-y-6">
          <SalesRepTable data={salesReps} />
        </TabsContent>

        <TabsContent value="forecast" className="space-y-6">
          <SalesForecast />
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <SalesPerformance />
        </TabsContent>

        <TabsContent value="team" className="space-y-6">
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Team Management</h2>
              <p className="text-muted-foreground">
                Manage your sales representatives and team structure. Add new reps directly or view those created through HR.
              </p>
            </div>
            <SalesRepTable data={salesReps} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SalesForceTool;
