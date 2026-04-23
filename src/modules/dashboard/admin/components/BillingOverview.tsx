
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Calendar, TrendingUp, Download, AlertTriangle } from 'lucide-react';

interface BillingOverviewProps {
  className?: string;
}

export const BillingOverview: React.FC<BillingOverviewProps> = ({ className }) => {
  // Mock billing data
  const billingData = {
    currentPlan: 'Professional',
    monthlyAmount: 299,
    nextBilling: '2024-02-15',
    status: 'active',
    paymentMethod: '**** 4242',
    invoices: [
      {
        id: 'INV-001',
        date: '2024-01-15',
        amount: 299,
        status: 'paid',
        services: ['Virtual Office', 'Meeting Rooms', 'CRM Tools']
      },
      {
        id: 'INV-002',
        date: '2023-12-15',
        amount: 299,
        status: 'paid',
        services: ['Virtual Office', 'Meeting Rooms', 'CRM Tools']
      },
      {
        id: 'INV-003',
        date: '2023-11-15',
        amount: 450,
        status: 'paid',
        services: ['Virtual Office', 'Meeting Rooms', 'CRM Tools', 'HR Management']
      }
    ],
    usage: {
      virtualOffice: { used: 85, limit: 100 },
      meetingRooms: { used: 12, limit: 20 },
      storage: { used: 2.4, limit: 10 }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'overdue':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getUsagePercentage = (used: number, limit: number) => {
    return Math.round((used / limit) * 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Billing Overview
        </CardTitle>
        <Button size="sm" variant="outline">
          Manage Billing
        </Button>
      </CardHeader>
      <CardContent>
        {/* Current Plan */}
        <div className="p-4 border rounded-lg mb-6">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium">{billingData.currentPlan} Plan</h4>
            <Badge className={getStatusColor(billingData.status)}>
              {billingData.status}
            </Badge>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Monthly Amount</p>
              <p className="font-medium">${billingData.monthlyAmount}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Next Billing</p>
              <p className="font-medium flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {billingData.nextBilling}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Payment Method</p>
              <p className="font-medium">{billingData.paymentMethod}</p>
            </div>
          </div>
        </div>

        {/* Usage Overview */}
        <div className="mb-6">
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Usage This Month
          </h4>
          <div className="space-y-3">
            {Object.entries(billingData.usage).map(([service, data]) => {
              const percentage = getUsagePercentage(data.used, data.limit);
              return (
                <div key={service} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="capitalize">{service.replace(/([A-Z])/g, ' $1').trim()}</span>
                    <span>{data.used} / {data.limit}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${getUsageColor(percentage)}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  {percentage >= 90 && (
                    <div className="flex items-center gap-1 text-xs text-red-600">
                      <AlertTriangle className="h-3 w-3" />
                      Usage limit approaching
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Invoices */}
        <div>
          <h4 className="font-medium mb-3">Recent Invoices</h4>
          <div className="space-y-2">
            {billingData.invoices.map((invoice) => (
              <div key={invoice.id} className="flex items-center justify-between p-3 border rounded">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{invoice.id}</span>
                    <Badge className={`text-xs ${getStatusColor(invoice.status)}`}>
                      {invoice.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{invoice.date}</p>
                  <p className="text-xs text-muted-foreground">
                    {invoice.services.join(', ')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">${invoice.amount}</p>
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 flex flex-wrap gap-2">
          <Button variant="outline" size="sm">
            Update Payment Method
          </Button>
          <Button variant="outline" size="sm">
            Download All Invoices
          </Button>
          <Button variant="outline" size="sm">
            Upgrade Plan
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default BillingOverview;
