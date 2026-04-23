
import React from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart, Users, LineChart } from 'lucide-react';
import SalesMetrics from './components/SalesMetrics';
import SalesStatsCards from './components/SalesStatsCards';
import { SalesRepTable } from './components/SalesRepTable';
import { SalesChart } from './components/SalesChart';
import SalesForecast from './components/SalesForecast';
import SignOutButton from '@/components/ui/SignOutButton';
import { useSalesforce } from './hooks/useSalesforce';

const SalesforceDashboard: React.FC = () => {
  const { salesStats, salesReps, salesByPeriod } = useSalesforce();

  // Transform sales data for the chart
  const chartData = salesByPeriod.map(item => ({
    name: item.period,
    revenue: item.revenue || 0,
    target: item.targetValue || 0,
  }));

  return (
    <div className="container mx-auto p-4 md:p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Sales Dashboard</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline">Settings</Button>
          <SignOutButton />
        </div>
      </div>

      <SalesStatsCards stats={salesStats} />

      <Tabs defaultValue="overview" className="mt-8">
        <TabsList className="mb-6 grid grid-cols-3 md:w-[400px]">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart className="h-4 w-4" />
            <span className="hidden sm:inline">Overview</span>
          </TabsTrigger>
          <TabsTrigger value="reps" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Sales Reps</span>
          </TabsTrigger>
          <TabsTrigger value="forecast" className="flex items-center gap-2">
            <LineChart className="h-4 w-4" />
            <span className="hidden sm:inline">Forecast</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Sales Performance</h2>
            <SalesChart data={chartData} />
            <div>
              <SalesMetrics />
            </div>
          </Card>
        </TabsContent>
        
        <TabsContent value="reps">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Sales Representatives</h2>
            <SalesRepTable data={salesReps} />
          </Card>
        </TabsContent>
        
        <TabsContent value="forecast">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Sales Forecast</h2>
            <SalesForecast />
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SalesforceDashboard;
