
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { DollarSign, TrendingUp, Users, Calendar } from 'lucide-react';

const RevenueAnalytics: React.FC = () => {
  const revenueData = [
    { month: 'Jan', revenue: 145000, recurring: 120000, oneTime: 25000, customers: 280 },
    { month: 'Feb', revenue: 158000, recurring: 135000, oneTime: 23000, customers: 295 },
    { month: 'Mar', revenue: 162000, recurring: 142000, oneTime: 20000, customers: 312 },
    { month: 'Apr', revenue: 175000, recurring: 155000, oneTime: 20000, customers: 328 },
    { month: 'May', revenue: 183000, recurring: 163000, oneTime: 20000, customers: 345 },
    { month: 'Jun', revenue: 196000, recurring: 175000, oneTime: 21000, customers: 365 }
  ];

  const serviceRevenue = [
    { name: 'Virtual Office', value: 485000, percentage: 42 },
    { name: 'Business Setup', value: 320000, percentage: 28 },
    { name: 'Physical Office', value: 235000, percentage: 20 },
    { name: 'Digital Tools', value: 115000, percentage: 10 }
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6">
      {/* Revenue Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$1,155,000</div>
            <p className="text-xs text-green-600 mt-1">+18.5% YTD</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Monthly Recurring</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$175,000</div>
            <p className="text-xs text-blue-600 mt-1">89% of total revenue</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">ARPU</CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$537</div>
            <p className="text-xs text-purple-600 mt-1">+12.3% vs last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Growth Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">22.1%</div>
            <p className="text-xs text-orange-600 mt-1">Monthly growth</p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue Trend Analysis</CardTitle>
          <CardDescription>Monthly revenue breakdown with recurring vs one-time payments</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <ComposedChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="recurring" fill="#3b82f6" name="Recurring Revenue" />
              <Bar dataKey="oneTime" fill="#10b981" name="One-time Revenue" />
              <Line type="monotone" dataKey="revenue" stroke="#ef4444" strokeWidth={3} name="Total Revenue" />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Service Revenue Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Revenue by Service</CardTitle>
            <CardDescription>Distribution of revenue across service categories</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={serviceRevenue}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({name, percentage}) => `${name} (${percentage}%)`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {serviceRevenue.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Revenue']} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue Insights</CardTitle>
            <CardDescription>Key insights and recommendations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <h4 className="font-semibold text-blue-900">Strong Recurring Base</h4>
              <p className="text-blue-800 text-sm">89% of revenue is recurring, indicating excellent business model stability and predictability.</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
              <h4 className="font-semibold text-green-900">Virtual Office Leading</h4>
              <p className="text-green-800 text-sm">Virtual office services generate 42% of total revenue. Consider expanding this offering.</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg border-l-4 border-orange-500">
              <h4 className="font-semibold text-orange-900">Growth Opportunity</h4>
              <p className="text-orange-800 text-sm">Digital tools segment has highest margins but lowest revenue share. Potential for expansion.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RevenueAnalytics;
