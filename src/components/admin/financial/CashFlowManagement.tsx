
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, ArrowUpCircle, ArrowDownCircle, DollarSign } from 'lucide-react';

const CashFlowManagement: React.FC = () => {
  const cashFlowData = [
    { month: 'Jan', inflow: 145000, outflow: 89000, netFlow: 56000, balance: 456000 },
    { month: 'Feb', inflow: 158000, outflow: 95000, netFlow: 63000, balance: 519000 },
    { month: 'Mar', inflow: 162000, outflow: 98000, netFlow: 64000, balance: 583000 },
    { month: 'Apr', inflow: 175000, outflow: 105000, netFlow: 70000, balance: 653000 },
    { month: 'May', inflow: 183000, outflow: 112000, netFlow: 71000, balance: 724000 },
    { month: 'Jun', inflow: 196000, outflow: 118000, netFlow: 78000, balance: 802000 }
  ];

  const forecastData = [
    { month: 'Jul', projected: 205000, confidence: 'High' },
    { month: 'Aug', projected: 215000, confidence: 'High' },
    { month: 'Sep', projected: 225000, confidence: 'Medium' },
    { month: 'Oct', projected: 238000, confidence: 'Medium' },
    { month: 'Nov', projected: 245000, confidence: 'Low' },
    { month: 'Dec', projected: 258000, confidence: 'Low' }
  ];

  return (
    <div className="space-y-6">
      {/* Cash Flow Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$802,000</div>
            <p className="text-xs text-green-600 mt-1">+78k this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Monthly Inflow</CardTitle>
            <ArrowUpCircle className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$196,000</div>
            <p className="text-xs text-blue-600 mt-1">+7.1% vs last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Monthly Outflow</CardTitle>
            <ArrowDownCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$118,000</div>
            <p className="text-xs text-red-600 mt-1">+5.4% vs last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Burn Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">6.8 months</div>
            <p className="text-xs text-purple-600 mt-1">At current rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Cash Flow Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Cash Flow Analysis</CardTitle>
          <CardDescription>Monthly cash inflows, outflows, and running balance</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={cashFlowData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="balance" 
                stroke="#8b5cf6" 
                fill="#8b5cf6" 
                fillOpacity={0.3}
                name="Cash Balance"
              />
              <Area 
                type="monotone" 
                dataKey="inflow" 
                stroke="#10b981" 
                fill="#10b981" 
                fillOpacity={0.2}
                name="Inflow"
              />
              <Area 
                type="monotone" 
                dataKey="outflow" 
                stroke="#ef4444" 
                fill="#ef4444" 
                fillOpacity={0.2}
                name="Outflow"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Cash Flow Forecast & Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>6-Month Cash Flow Forecast</CardTitle>
            <CardDescription>Projected cash flow based on current trends</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={forecastData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="projected" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-4 text-sm text-muted-foreground">
              <p>• High confidence: Historical data + confirmed contracts</p>
              <p>• Medium confidence: Trend-based projections</p>
              <p>• Low confidence: Growth assumptions</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cash Flow Insights</CardTitle>
            <CardDescription>Analysis and recommendations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
              <h4 className="font-semibold text-green-900">Strong Position</h4>
              <p className="text-green-800 text-sm">Current cash balance provides 6.8 months runway at current burn rate. Financial position is very healthy.</p>
            </div>
            
            <div className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <h4 className="font-semibold text-blue-900">Positive Trend</h4>
              <p className="text-blue-800 text-sm">Monthly net cash flow averaging $67k. Consistent growth in both revenue and cash generation.</p>
            </div>
            
            <div className="p-3 bg-orange-50 rounded-lg border-l-4 border-orange-500">
              <h4 className="font-semibold text-orange-900">Optimization Opportunity</h4>
              <p className="text-orange-800 text-sm">Consider investing excess cash in growth initiatives or short-term investments to maximize returns.</p>
            </div>

            <div className="p-3 bg-purple-50 rounded-lg border-l-4 border-purple-500">
              <h4 className="font-semibold text-purple-900">Forecast Alert</h4>
              <p className="text-purple-800 text-sm">December projection shows potential for $258k monthly revenue. Plan for scaling operations accordingly.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CashFlowManagement;
