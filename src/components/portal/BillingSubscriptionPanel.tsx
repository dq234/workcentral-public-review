import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CreditCard, Calendar, BarChart, Download, ExternalLink } from 'lucide-react';

export const BillingSubscriptionPanel: React.FC = () => {
  // Mock billing data
  const billingData = {
    currentPlan: 'Professional Plan',
    monthlyPrice: '$99',
    nextBilling: 'March 15, 2024',
    paymentMethod: '**** 4242',
    usageStats: [
      { name: 'API Calls', used: 8500, limit: 10000 },
      { name: 'Storage', used: 45, limit: 100 },
      { name: 'Team Members', used: 8, limit: 15 }
    ],
    recentInvoices: [
      { id: 'INV-001', date: 'Feb 15, 2024', amount: '$99', status: 'Paid' },
      { id: 'INV-002', date: 'Jan 15, 2024', amount: '$99', status: 'Paid' }
    ]
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          Billing & Subscription
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Plan */}
        <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-foreground">{billingData.currentPlan}</h3>
            <Badge variant="default">Active</Badge>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              <Calendar className="h-4 w-4 inline mr-1" />
              Next billing: {billingData.nextBilling}
            </span>
            <span className="font-semibold text-lg">{billingData.monthlyPrice}/mo</span>
          </div>
          <div className="mt-3">
            <Button size="sm" variant="outline">
              <ExternalLink className="h-4 w-4 mr-2" />
              Manage Plan
            </Button>
          </div>
        </div>

        {/* Usage Stats */}
        <div className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <BarChart className="h-4 w-4" />
            Usage Statistics
          </h4>
          {billingData.usageStats.map((stat, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>{stat.name}</span>
                <span className="text-muted-foreground">
                  {stat.used.toLocaleString()} / {stat.limit.toLocaleString()}
                </span>
              </div>
              <Progress 
                value={(stat.used / stat.limit) * 100} 
                className="h-2"
              />
            </div>
          ))}
        </div>

        {/* Recent Invoices */}
        <div className="space-y-3">
          <h4 className="font-medium">Recent Invoices</h4>
          <div className="space-y-2">
            {billingData.recentInvoices.map((invoice, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div>
                  <p className="font-medium text-sm">{invoice.id}</p>
                  <p className="text-xs text-muted-foreground">{invoice.date}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{invoice.amount}</span>
                  <Badge variant={invoice.status === 'Paid' ? 'default' : 'destructive'}>
                    {invoice.status}
                  </Badge>
                  <Button size="sm" variant="ghost">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Method */}
        <div className="p-3 rounded-lg bg-muted/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Payment Method</p>
              <p className="text-xs text-muted-foreground">Card ending in {billingData.paymentMethod}</p>
            </div>
            <Button size="sm" variant="outline">
              Update
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};