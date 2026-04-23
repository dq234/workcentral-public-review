import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { DollarSign, CreditCard, TrendingUp, AlertCircle } from 'lucide-react';

interface BillingInsightsProps {
  filters: any;
}

export const BillingInsights: React.FC<BillingInsightsProps> = ({ filters }) => {
  const spendingData = [
    { month: 'Jan', crm: 99, office: 199, support: 49, training: 79 },
    { month: 'Feb', crm: 99, office: 199, support: 49, training: 79 },
    { month: 'Mar', crm: 149, office: 199, support: 49, training: 159 },
    { month: 'Apr', crm: 149, office: 299, support: 79, training: 159 },
    { month: 'May', crm: 149, office: 299, support: 79, training: 159 },
    { month: 'Jun', crm: 149, office: 299, support: 79, training: 239 }
  ];

  const renewalData = [
    { service: 'CRM Pro', amount: 149, date: '2024-03-15', status: 'pending' },
    { service: 'Office Suite', amount: 299, date: '2024-03-20', status: 'paid' },
    { service: 'Training Package', amount: 239, date: '2024-04-01', status: 'pending' },
    { service: 'Support Premium', amount: 79, date: '2024-04-10', status: 'paid' }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Spend</p>
                <p className="text-2xl font-bold">$766</p>
                <p className="text-xs text-green-600">-5% vs last month</p>
              </div>
              <DollarSign className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Invoices</p>
                <p className="text-2xl font-bold">$388</p>
                <p className="text-xs text-red-600">2 invoices</p>
              </div>
              <AlertCircle className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Annual Savings</p>
                <p className="text-2xl font-bold">$1,440</p>
                <p className="text-xs text-green-600">vs competitors</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Payment Health</p>
                <p className="text-2xl font-bold">95%</p>
                <p className="text-xs text-green-600">Excellent</p>
              </div>
              <CreditCard className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Spending Trends by Service</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={spendingData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="office" stroke="#3B82F6" name="Office" />
              <Line type="monotone" dataKey="training" stroke="#10B981" name="Training" />
              <Line type="monotone" dataKey="crm" stroke="#F59E0B" name="CRM" />
              <Line type="monotone" dataKey="support" stroke="#EF4444" name="Support" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Renewals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {renewalData.map((renewal, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="font-medium text-sm">{renewal.service}</p>
                  <p className="text-xs text-muted-foreground">{renewal.date}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold">${renewal.amount}</span>
                  <Badge variant={renewal.status === 'paid' ? 'default' : 'destructive'}>
                    {renewal.status}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cost Optimization</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm">Budget Utilization</span>
                <span className="text-sm font-medium">76%</span>
              </div>
              <Progress value={76} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="p-3 rounded-lg bg-green-50 border border-green-200">
                <p className="text-sm font-medium text-green-800">Optimization Available</p>
                <p className="text-xs text-green-600">Switch to annual billing to save $92/month</p>
              </div>
              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
                <p className="text-sm font-medium text-blue-800">Usage Alert</p>
                <p className="text-xs text-blue-600">You're under-utilizing your Office plan by 23%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};