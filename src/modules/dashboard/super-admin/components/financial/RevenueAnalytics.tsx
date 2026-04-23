import React, { useState } from 'react'; // cache-bust v4
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { Calendar, Download, TrendingUp } from 'lucide-react';
import { useRevenueBreakdown, useRevenueTimeSeries } from '@/hooks/dashboard/useFinancialData';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
// Local currency formatter (NGN)
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
};


const RevenueAnalytics: React.FC = () => {
  const [timePeriod, setTimePeriod] = useState<'7d' | '30d' | '90d'>('30d');
  const { data: revenueBreakdown, isLoading: breakdownLoading } = useRevenueBreakdown();
  const { data: timeSeries, isLoading: timeSeriesLoading } = useRevenueTimeSeries(timePeriod);

  const pieColors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  const revenueBreakdownData = revenueBreakdown ? [
    { name: 'Subscriptions', value: revenueBreakdown.subscription_revenue, color: '#3B82F6' },
    { name: 'Add-ons', value: revenueBreakdown.addon_revenue, color: '#10B981' },
    { name: 'Services', value: revenueBreakdown.service_revenue, color: '#F59E0B' },
    { name: 'One-time', value: revenueBreakdown.one_time_revenue, color: '#EF4444' }
  ] : [];

  const exportData = () => {
    // Implement CSV export functionality
    const csvData = timeSeries?.map(item => 
      `${item.date},${item.revenue},${item.subscriptions},${item.transactions}`
    ).join('\n');
    
    const blob = new Blob([`Date,Revenue,Subscriptions,Transactions\n${csvData}`], 
      { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `revenue-data-${timePeriod}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header with Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Revenue Analytics</h2>
          <p className="text-muted-foreground">Track revenue performance and trends</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={exportData}>
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
          <div className="flex items-center gap-2">
            {(['7d', '30d', '90d'] as const).map((period) => (
              <Button
                key={period}
                variant={timePeriod === period ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTimePeriod(period)}
              >
                {period === '7d' ? '7 Days' : period === '30d' ? '30 Days' : '90 Days'}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Revenue Overview</TabsTrigger>
          <TabsTrigger value="breakdown">Revenue Breakdown</TabsTrigger>
          <TabsTrigger value="trends">Trend Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Revenue Trend Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Revenue Trend - Last {timePeriod === '7d' ? '7 Days' : timePeriod === '30d' ? '30 Days' : '90 Days'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {timeSeriesLoading ? (
                <div className="flex items-center justify-center h-80">
                  <LoadingSpinner />
                </div>
              ) : (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={timeSeries}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        tickFormatter={(value) => new Date(value).toLocaleDateString()}
                      />
                      <YAxis tickFormatter={(value) => formatCurrency(value)} />
                      <Tooltip 
                        labelFormatter={(value) => new Date(value).toLocaleDateString()}
                        formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="#3B82F6" 
                        strokeWidth={3}
                        dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, stroke: '#3B82F6', strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Revenue vs Subscriptions */}
          <Card>
            <CardHeader>
              <CardTitle>Revenue vs New Subscriptions</CardTitle>
            </CardHeader>
            <CardContent>
              {timeSeriesLoading ? (
                <div className="flex items-center justify-center h-80">
                  <LoadingSpinner />
                </div>
              ) : (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={timeSeries}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        tickFormatter={(value) => new Date(value).toLocaleDateString()}
                      />
                      <YAxis yAxisId="left" tickFormatter={(value) => formatCurrency(value)} />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip 
                        labelFormatter={(value) => new Date(value).toLocaleDateString()}
                        formatter={(value: number, name: string) => [
                          name === 'revenue' ? formatCurrency(value) : value,
                          name === 'revenue' ? 'Revenue' : 'New Subscriptions'
                        ]}
                      />
                      <Bar yAxisId="left" dataKey="revenue" fill="#3B82F6" />
                      <Line yAxisId="right" type="monotone" dataKey="subscriptions" stroke="#10B981" strokeWidth={2} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="breakdown" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Breakdown Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Revenue by Source</CardTitle>
              </CardHeader>
              <CardContent>
                {breakdownLoading ? (
                  <div className="flex items-center justify-center h-80">
                    <LoadingSpinner />
                  </div>
                ) : (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={revenueBreakdownData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {revenueBreakdownData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => formatCurrency(value)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Revenue Breakdown Table */}
            <Card>
              <CardHeader>
                <CardTitle>Revenue Breakdown Details</CardTitle>
              </CardHeader>
              <CardContent>
                {breakdownLoading ? (
                  <LoadingSpinner />
                ) : (
                  <div className="space-y-4">
                    {revenueBreakdownData.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="font-medium">{item.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">{formatCurrency(item.value)}</div>
                          <div className="text-sm text-muted-foreground">
                            {((item.value / revenueBreakdownData.reduce((sum, i) => sum + i.value, 0)) * 100).toFixed(1)}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          {/* Growth Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Revenue Growth</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">+15.5%</div>
                <p className="text-sm text-muted-foreground">Month over month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Subscription Growth</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">+8.2%</div>
                <p className="text-sm text-muted-foreground">New subscriptions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">ARPU Growth</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">+5.1%</div>
                <p className="text-sm text-muted-foreground">Average revenue per user</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default RevenueAnalytics;