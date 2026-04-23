
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, DollarSign, Users, Activity } from 'lucide-react';

const BusinessIntelligenceOverview: React.FC = () => {
  const revenueData = [
    { month: 'Jan', revenue: 45000, users: 1200, retention: 85 },
    { month: 'Feb', revenue: 52000, users: 1450, retention: 87 },
    { month: 'Mar', revenue: 48000, users: 1380, retention: 89 },
    { month: 'Apr', revenue: 61000, users: 1680, retention: 91 },
    { month: 'May', revenue: 55000, users: 1590, retention: 88 },
    { month: 'Jun', revenue: 67000, users: 1820, retention: 92 }
  ];

  const servicePerformance = [
    { service: 'Virtual Office', revenue: 180000, growth: 23 },
    { service: 'Business Setup', revenue: 145000, growth: 18 },
    { service: 'Physical Office', revenue: 120000, growth: 15 },
    { service: 'Digital Tools', revenue: 95000, growth: 31 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <TrendingUp className="h-5 w-5 mr-2" />
          Business Intelligence Overview
        </CardTitle>
        <CardDescription>
          Strategic insights and performance metrics across all business units
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Revenue Trend */}
        <div>
          <h4 className="text-sm font-semibold mb-3">Revenue & User Growth Trend</h4>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} />
              <Line type="monotone" dataKey="users" stroke="#10b981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Service Performance */}
        <div>
          <h4 className="text-sm font-semibold mb-3">Service Line Performance</h4>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={servicePerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="service" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <DollarSign className="h-6 w-6 mx-auto mb-2 text-blue-600" />
            <div className="text-lg font-bold">$2.4M</div>
            <div className="text-xs text-muted-foreground">YTD Revenue</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <Users className="h-6 w-6 mx-auto mb-2 text-green-600" />
            <div className="text-lg font-bold">89%</div>
            <div className="text-xs text-muted-foreground">Avg Retention</div>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Activity className="h-6 w-6 mx-auto mb-2 text-purple-600" />
            <div className="text-lg font-bold">22%</div>
            <div className="text-xs text-muted-foreground">Growth Rate</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BusinessIntelligenceOverview;
