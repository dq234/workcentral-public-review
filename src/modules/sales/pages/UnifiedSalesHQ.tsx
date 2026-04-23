import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import UnifiedCustomerManager from '../components/UnifiedCustomerManager';
import UnifiedAnalyticsDashboard from '../components/UnifiedAnalyticsDashboard';
import SalesForecasting from '../components/SalesForecasting';
import SalesPipelineManager from '../components/SalesPipelineManager';
import EnhancedAISalesAssistant from '../components/EnhancedAISalesAssistant';
import AdvancedAnalyticsDashboard from '../components/AdvancedAnalyticsDashboard';
import EnterpriseSecurity from '../components/EnterpriseSecurity';
import ClientSalesPortal from '../components/ClientSalesPortal';
import SalesMetricsCard from '../components/SalesMetricsCard';
import { BarChart3, Users, Target, TrendingUp, Settings, RefreshCw } from 'lucide-react';

interface UnifiedSalesHQProps {
  workspaceId?: string;
}

const UnifiedSalesHQ: React.FC<UnifiedSalesHQProps> = ({ workspaceId }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [quickStats] = useState({
    totalCustomers: 1247,
    activeDeals: 89,
    monthlyRevenue: 485000,
    conversionRate: 12.5,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Unified Sales HQ</h1>
          <p className="text-muted-foreground">
            Your complete sales and customer management command center
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="px-3 py-1">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
            Real-time sync
          </Badge>
          <Button variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </Button>
          <Button>
            <RefreshCw className="mr-2 h-4 w-4" />
            Sync Data
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{quickStats.totalCustomers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Across all systems
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Deals</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{quickStats.activeDeals}</div>
            <p className="text-xs text-muted-foreground">
              In pipeline
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${quickStats.monthlyRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+15.2%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{quickStats.conversionRate}%</div>
            <p className="text-xs text-muted-foreground">
              Lead to customer
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="dashboard">Analytics</TabsTrigger>
          <TabsTrigger value="customers">Customers</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="forecasting">Forecasting</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
          <TabsTrigger value="advanced-analytics">Advanced Analytics</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="client-portal">Client Portal</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-4">
          <SalesMetricsCard />
          <UnifiedAnalyticsDashboard />
        </TabsContent>

        <TabsContent value="customers" className="space-y-4">
          <UnifiedCustomerManager />
        </TabsContent>

        <TabsContent value="pipeline" className="space-y-4">
          <SalesPipelineManager />
        </TabsContent>

        <TabsContent value="forecasting" className="space-y-4">
          <SalesForecasting />
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <EnhancedAISalesAssistant />
        </TabsContent>

        <TabsContent value="advanced-analytics" className="space-y-4">
          <AdvancedAnalyticsDashboard />
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <EnterpriseSecurity />
        </TabsContent>

        <TabsContent value="client-portal" className="space-y-4">
          <ClientSalesPortal />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UnifiedSalesHQ;