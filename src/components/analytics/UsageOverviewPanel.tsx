import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, Clock, Zap } from 'lucide-react';

interface UsageOverviewPanelProps {
  filters: any;
}

export const UsageOverviewPanel: React.FC<UsageOverviewPanelProps> = ({ filters }) => {
  // Empty data — populated when real analytics events are available
  const weeklyUsageData: { name: string; office: number; crm: number; training: number; support: number }[] = [];

  const moduleUsageData: { name: string; value: number; color: string }[] = [];

  const usageTrends: { month: string; total: number }[] = [];

  const keyMetrics = [
    {
      title: 'Total Sessions',
      value: '0',
      change: '--',
      trend: 'up',
      icon: Users
    },
    {
      title: 'Avg. Session Duration',
      value: '0m',
      change: '--',
      trend: 'up',
      icon: Clock
    },
    {
      title: 'Most Used Feature',
      value: 'N/A',
      change: '--',
      trend: 'up',
      icon: Zap
    },
    {
      title: 'Efficiency Score',
      value: '0%',
      change: '--',
      trend: 'up',
      icon: TrendingUp
    }
  ];

  return (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {keyMetrics.map((metric, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{metric.title}</p>
                  <p className="text-2xl font-bold">{metric.value}</p>
                  <p className="text-xs text-muted-foreground">{metric.change}</p>
                </div>
                <div className="p-2 bg-primary/10 rounded-full">
                  <metric.icon className="h-5 w-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Usage Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyUsageData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="office" stackId="a" fill="#3B82F6" name="Office" />
                <Bar dataKey="crm" stackId="a" fill="#10B981" name="CRM" />
                <Bar dataKey="training" stackId="a" fill="#F59E0B" name="Training" />
                <Bar dataKey="support" stackId="a" fill="#EF4444" name="Support" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Module Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Module Usage Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={moduleUsageData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {moduleUsageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Usage Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Usage Trends (6 Months)
            <Badge variant="secondary">+23% Growth</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={usageTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="total" 
                stroke="#3B82F6" 
                strokeWidth={3}
                dot={{ fill: '#3B82F6', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Feature Usage Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Most & Least Used Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3 text-green-600">Most Used</h4>
              <div className="space-y-2">
                {[
                  { name: 'Meeting Room Booking', usage: '89%' },
                  { name: 'Document Generation', usage: '76%' },
                  { name: 'Support Tickets', usage: '65%' }
                ].map((feature, index) => (
                  <div key={index} className="flex justify-between items-center p-2 rounded bg-green-50">
                    <span className="text-sm">{feature.name}</span>
                    <Badge variant="default">{feature.usage}</Badge>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-3 text-orange-600">Least Used</h4>
              <div className="space-y-2">
                {[
                  { name: 'Advanced Analytics', usage: '12%' },
                  { name: 'Team Collaboration', usage: '18%' },
                  { name: 'Custom Reports', usage: '23%' }
                ].map((feature, index) => (
                  <div key={index} className="flex justify-between items-center p-2 rounded bg-orange-50">
                    <span className="text-sm">{feature.name}</span>
                    <Badge variant="outline">{feature.usage}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};