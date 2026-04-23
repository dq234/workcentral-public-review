
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Percent } from 'lucide-react';

const ProfitLossAnalysis: React.FC = () => {
  const pnlData = [
    { month: 'Jan', revenue: 145000, costs: 58000, grossProfit: 87000, netProfit: 62000 },
    { month: 'Feb', revenue: 158000, costs: 63200, grossProfit: 94800, netProfit: 68400 },
    { month: 'Mar', revenue: 162000, costs: 64800, grossProfit: 97200, netProfit: 70200 },
    { month: 'Apr', revenue: 175000, costs: 70000, grossProfit: 105000, netProfit: 76000 },
    { month: 'May', revenue: 183000, costs: 73200, grossProfit: 109800, netProfit: 79400 },
    { month: 'Jun', revenue: 196000, costs: 78400, grossProfit: 117600, netProfit: 85100 }
  ];

  const expenseBreakdown = [
    { category: 'Personnel', amount: 45000, percentage: 57.6 },
    { category: 'Technology', amount: 12000, percentage: 15.4 },
    { category: 'Office & Facilities', amount: 8500, percentage: 10.9 },
    { category: 'Marketing', amount: 7200, percentage: 9.2 },
    { category: 'Legal & Compliance', amount: 3500, percentage: 4.5 },
    { category: 'Other', amount: 1800, percentage: 2.3 }
  ];

  return (
    <div className="space-y-6">
      {/* P&L Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Gross Profit</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$117,600</div>
            <p className="text-xs text-green-600 mt-1">60.0% margin</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$85,100</div>
            <p className="text-xs text-blue-600 mt-1">43.4% margin</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Operating Costs</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$78,400</div>
            <p className="text-xs text-red-600 mt-1">40.0% of revenue</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">EBITDA</CardTitle>
            <Percent className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$92,300</div>
            <p className="text-xs text-purple-600 mt-1">47.1% margin</p>
          </CardContent>
        </Card>
      </div>

      {/* P&L Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Profit & Loss Trend</CardTitle>
          <CardDescription>Monthly revenue, costs, and profit analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={pnlData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} name="Revenue" />
              <Line type="monotone" dataKey="costs" stroke="#ef4444" strokeWidth={2} name="Total Costs" />
              <Line type="monotone" dataKey="grossProfit" stroke="#10b981" strokeWidth={2} name="Gross Profit" />
              <Line type="monotone" dataKey="netProfit" stroke="#8b5cf6" strokeWidth={2} name="Net Profit" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Expense Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Operating Expenses Breakdown</CardTitle>
            <CardDescription>Cost structure analysis by category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={expenseBreakdown} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="category" type="category" width={100} />
                <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Amount']} />
                <Bar dataKey="amount" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Financial Health Metrics</CardTitle>
            <CardDescription>Key profitability and efficiency ratios</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="font-medium">Gross Margin</span>
              <span className="text-lg font-bold text-green-600">60.0%</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="font-medium">Net Margin</span>
              <span className="text-lg font-bold text-blue-600">43.4%</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
              <span className="font-medium">EBITDA Margin</span>
              <span className="text-lg font-bold text-purple-600">47.1%</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
              <span className="font-medium">Operating Ratio</span>
              <span className="text-lg font-bold text-orange-600">40.0%</span>
            </div>
            
            <div className="mt-4 p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border">
              <h4 className="font-semibold text-green-900 mb-2">Financial Health Score: Excellent</h4>
              <p className="text-sm text-green-800">Strong profitability with healthy margins. Cost structure is well-optimized and sustainable for continued growth.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProfitLossAnalysis;
