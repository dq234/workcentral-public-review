
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard, ArrowRight, CalendarClock, Receipt, AlertCircle } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { formatDate } from '../../utils';
import { format } from 'date-fns';

interface BillingInformationProps {
  nextPayment?: {
    amount: number;
    date: string;
    service: string;
  };
  recentInvoices: any[];
}

const BillingInformation: React.FC<BillingInformationProps> = ({ 
  nextPayment, 
  recentInvoices 
}) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate days until next payment
  const getDaysUntilPayment = (dateString: string) => {
    const today = new Date();
    const paymentDate = new Date(dateString);
    const diffTime = paymentDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const formatInvoiceDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch (e) {
      return dateString;
    }
  };

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-base font-medium">Billing Information</CardTitle>
        <Button variant="ghost" size="sm" className="text-xs h-7 px-2">
          <span>Billing Center</span>
          <ArrowRight className="ml-1 h-3 w-3" />
        </Button>
      </CardHeader>
      <CardContent>
        {nextPayment ? (
          <div className="space-y-4">
            <div className="bg-primary/5 border border-primary/10 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="flex items-center text-sm font-medium mb-1 text-primary">
                    <CalendarClock className="h-3.5 w-3.5 mr-1" />
                    Next Payment
                  </h4>
                  <p className="text-xs text-muted-foreground mb-2">
                    Due in {getDaysUntilPayment(nextPayment.date)} days
                  </p>
                  <p className="text-sm">{nextPayment.service}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">{formatCurrency(nextPayment.amount)}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatInvoiceDate(nextPayment.date)}
                  </p>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="flex items-center text-sm font-medium mb-3">
                <Receipt className="h-3.5 w-3.5 mr-1" />
                Recent Invoices
              </h4>
              <div className="space-y-3">
                {recentInvoices.length > 0 ? (
                  recentInvoices.slice(0, 3).map((invoice: any, index: number) => (
                    <div key={index} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                      <div>
                        <p className="text-xs font-medium">{invoice.description || 'Service Invoice'}</p>
                        <p className="text-xs text-muted-foreground">{formatInvoiceDate(invoice.date)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-1.5 py-0.5 rounded ${
                          invoice.status === 'paid' ? 'bg-green-100 text-green-800' : 
                          invoice.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-red-100 text-red-800'
                        }`}>
                          {invoice.status}
                        </span>
                        <span className="text-xs font-medium">{formatCurrency(invoice.amount)}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex items-center justify-center p-4 bg-muted/50 rounded-lg">
                    <p className="text-xs text-muted-foreground">No recent invoices</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-[200px] bg-muted/20 rounded-lg">
            <AlertCircle className="h-8 w-8 mb-2 text-muted-foreground opacity-50" />
            <p className="text-sm font-medium">No billing information</p>
            <p className="text-xs text-muted-foreground mt-1">Your billing details will appear here</p>
            <Button variant="outline" size="sm" className="mt-4">
              <CreditCard className="h-3.5 w-3.5 mr-1.5" />
              Set up billing
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BillingInformation;
