
import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, TrendingUp, TrendingDown, PieChart } from 'lucide-react';
import TransactionsList from './components/TransactionsList';

const AccountingTool: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Mock financial data
  const financialData = {
    totalRevenue: 2500000,
    totalExpenses: 1200000,
    netProfit: 1300000,
    monthlyGrowth: 12.5
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Accounting & Finance</h1>
        <p className="text-muted-foreground">Manage your business finances and accounting</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(financialData.totalRevenue)}
                </div>
                <p className="text-xs text-muted-foreground">
                  +{financialData.monthlyGrowth}% from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                <TrendingDown className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {formatCurrency(financialData.totalExpenses)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Office rent, salaries, utilities
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {formatCurrency(financialData.netProfit)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Revenue minus expenses
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
                <PieChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {((financialData.netProfit / financialData.totalRevenue) * 100).toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Healthy profit margin
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Client Payment</p>
                      <p className="text-sm text-muted-foreground">Project ABC Invoice</p>
                    </div>
                    <div className="text-green-600 font-semibold">
                      +{formatCurrency(500000)}
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Office Rent</p>
                      <p className="text-sm text-muted-foreground">Monthly rent payment</p>
                    </div>
                    <div className="text-red-600 font-semibold">
                      -{formatCurrency(250000)}
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Software License</p>
                      <p className="text-sm text-muted-foreground">Annual subscription</p>
                    </div>
                    <div className="text-red-600 font-semibold">
                      -{formatCurrency(75000)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Expense Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Office & Rent</span>
                    <span className="font-semibold">{formatCurrency(600000)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Salaries & Benefits</span>
                    <span className="font-semibold">{formatCurrency(400000)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Technology & Software</span>
                    <span className="font-semibold">{formatCurrency(150000)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Marketing</span>
                    <span className="font-semibold">{formatCurrency(50000)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="transactions">
          <TransactionsList />
        </TabsContent>

        <TabsContent value="invoices">
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold mb-2">Invoice Management</h3>
            <p className="text-muted-foreground">Create and manage invoices for your clients</p>
          </div>
        </TabsContent>

        <TabsContent value="reports">
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold mb-2">Financial Reports</h3>
            <p className="text-muted-foreground">Generate detailed financial reports and analytics</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AccountingTool;
