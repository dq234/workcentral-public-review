
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CreditCard, DollarSign, FileText } from 'lucide-react';

interface BillingInfo {
  currentPlan: string;
  nextBilling: string;
  amount: number;
  status: string;
  recentInvoices?: Array<{
    id: string;
    amount: number;
    date: string;
    status: string;
  }>;
}

interface BillingWidgetProps {
  billingInfo?: BillingInfo;
  expanded?: boolean;
}

export const BillingWidget: React.FC<BillingWidgetProps> = ({ 
  billingInfo, 
  expanded = false 
}) => {
  if (!billingInfo) {
    return (
      <div className="text-center py-8 text-gray-500">
        <CreditCard className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>No billing information available</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Current Plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-medium">{billingInfo.currentPlan}</span>
              <Badge variant={billingInfo.status === 'active' ? 'default' : 'secondary'}>
                {billingInfo.status}
              </Badge>
            </div>
            <div className="text-sm text-gray-600">
              Next billing: {new Date(billingInfo.nextBilling).toLocaleDateString()}
            </div>
            <div className="text-2xl font-bold">
              ${billingInfo.amount.toFixed(2)}
            </div>
          </div>
        </CardContent>
      </Card>

      {expanded && billingInfo.recentInvoices && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Recent Invoices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {billingInfo.recentInvoices.map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between py-2 border-b last:border-b-0">
                  <div>
                    <div className="font-medium">${invoice.amount.toFixed(2)}</div>
                    <div className="text-sm text-gray-600">
                      {new Date(invoice.date).toLocaleDateString()}
                    </div>
                  </div>
                  <Badge variant={invoice.status === 'paid' ? 'default' : 'secondary'}>
                    {invoice.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Button className="w-full" variant="outline">
        Manage Billing
      </Button>
    </div>
  );
};
