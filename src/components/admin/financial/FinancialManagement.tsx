
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DollarSign, TrendingUp, PieChart, BarChart3, Globe, Calculator } from 'lucide-react';
import RevenueAnalytics from './RevenueAnalytics';
import ProfitLossAnalysis from './ProfitLossAnalysis';
import CashFlowManagement from './CashFlowManagement';
import TaxReporting from './TaxReporting';
import InvestmentTracking from './InvestmentTracking';
import MultiCurrencySupport from './MultiCurrencySupport';
import ReportGenerator from './ReportGenerator';
import FinancialDashboard from './FinancialDashboard';
import AdminRouteErrorBoundary from '@/components/error/AdminRouteErrorBoundary';

const FinancialManagement: React.FC = () => {
  const financialKPIs = [
    {
      title: 'Monthly Recurring Revenue',
      value: '$186,400',
      change: '+12.5%',
      icon: <DollarSign className="h-5 w-5 text-green-600" />
    },
    {
      title: 'Gross Profit Margin',
      value: '68.2%',
      change: '+2.1%',
      icon: <TrendingUp className="h-5 w-5 text-blue-600" />
    },
    {
      title: 'Operating Cash Flow',
      value: '$124,800',
      change: '+8.7%',
      icon: <BarChart3 className="h-5 w-5 text-purple-600" />
    },
    {
      title: 'Customer LTV',
      value: '$4,250',
      change: '+15.3%',
      icon: <PieChart className="h-5 w-5 text-orange-600" />
    }
  ];

  return (
    <div className="space-y-6">
      {/* Financial KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {financialKPIs.map((kpi, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
              {kpi.icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.value}</div>
              <p className="text-xs text-green-600 flex items-center mt-1">
                <TrendingUp className="h-3 w-3 mr-1" />
                {kpi.change} from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Financial Management Tabs */}
      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="profit-loss">P&L</TabsTrigger>
          <TabsTrigger value="cash-flow">Cash Flow</TabsTrigger>
          <TabsTrigger value="tax">Tax</TabsTrigger>
          <TabsTrigger value="investments">Investments</TabsTrigger>
          <TabsTrigger value="currency">Multi-Currency</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          <AdminRouteErrorBoundary>
            <FinancialDashboard />
          </AdminRouteErrorBoundary>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <AdminRouteErrorBoundary>
            <ReportGenerator />
          </AdminRouteErrorBoundary>
        </TabsContent>

        <TabsContent value="revenue" className="space-y-6">
          <AdminRouteErrorBoundary>
            <RevenueAnalytics />
          </AdminRouteErrorBoundary>
        </TabsContent>

        <TabsContent value="profit-loss" className="space-y-6">
          <AdminRouteErrorBoundary>
            <ProfitLossAnalysis />
          </AdminRouteErrorBoundary>
        </TabsContent>

        <TabsContent value="cash-flow" className="space-y-6">
          <AdminRouteErrorBoundary>
            <CashFlowManagement />
          </AdminRouteErrorBoundary>
        </TabsContent>

        <TabsContent value="tax" className="space-y-6">
          <AdminRouteErrorBoundary>
            <TaxReporting />
          </AdminRouteErrorBoundary>
        </TabsContent>

        <TabsContent value="investments" className="space-y-6">
          <AdminRouteErrorBoundary>
            <InvestmentTracking />
          </AdminRouteErrorBoundary>
        </TabsContent>

        <TabsContent value="currency" className="space-y-6">
          <AdminRouteErrorBoundary>
            <MultiCurrencySupport />
          </AdminRouteErrorBoundary>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FinancialManagement;
