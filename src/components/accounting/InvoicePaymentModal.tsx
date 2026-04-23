import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { CreditCard, DollarSign, Loader2 } from 'lucide-react';
import { invoicePaymentService, InvoicePaymentRequest } from '@/services/invoicePaymentService';
import { toast } from 'sonner';

interface InvoicePaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: {
    id: string;
    invoice_number: string;
    total_amount: number;
    currency?: string;
    customer?: {
      name: string;
      email: string;
    };
  };
}

const paymentGateways = [
  {
    id: 'stripe',
    name: 'Stripe',
    description: 'Credit/Debit Cards, Apple Pay, Google Pay',
    icon: CreditCard,
    countries: ['Global']
  },
  {
    id: 'paystack',
    name: 'Paystack',
    description: 'Bank transfers, Cards, USSD, Mobile Money',
    icon: DollarSign,
    countries: ['Nigeria', 'Ghana', 'South Africa']
  },
  {
    id: 'flutterwave',
    name: 'Flutterwave',
    description: 'Cards, Bank transfers, Mobile Money',
    icon: DollarSign,
    countries: ['Africa', 'Global']
  }
];

export const InvoicePaymentModal: React.FC<InvoicePaymentModalProps> = ({
  isOpen,
  onClose,
  invoice
}) => {
  const [selectedGateway, setSelectedGateway] = useState<string>('stripe');
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = async () => {
    if (!invoice.customer?.name || !invoice.customer?.email) {
      toast.error('Customer information is required for payment processing');
      return;
    }

    setIsProcessing(true);
    
    try {
      const paymentRequest: InvoicePaymentRequest = {
        invoiceId: invoice.id,
        amount: invoice.total_amount,
        currency: invoice.currency || 'USD',
        customerName: invoice.customer.name,
        customerEmail: invoice.customer.email,
        paymentMethod: selectedGateway as 'paystack' | 'flutterwave' | 'stripe',
        invoiceNumber: invoice.invoice_number
      };

      const result = await invoicePaymentService.processInvoicePayment(paymentRequest);
      
      if (result.success && result.redirectUrl) {
        toast.success('Redirecting to payment gateway...');
        // Open payment gateway in new tab
        window.open(result.redirectUrl, '_blank');
        onClose();
      } else {
        toast.error(result.message || 'Payment initiation failed');
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      toast.error(error.message || 'Payment processing failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase()
    }).format(amount);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Pay Invoice</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Invoice Summary */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Invoice Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Invoice Number:</span>
                <span className="text-sm font-medium">{invoice.invoice_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Customer:</span>
                <span className="text-sm font-medium">{invoice.customer?.name}</span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="font-medium">Total Amount:</span>
                <span className="font-bold text-lg">
                  {formatCurrency(invoice.total_amount, invoice.currency)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Payment Gateway Selection */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Select Payment Method</CardTitle>
              <CardDescription>Choose your preferred payment gateway</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={selectedGateway} onValueChange={setSelectedGateway}>
                <div className="space-y-3">
                  {paymentGateways.map((gateway) => (
                    <div key={gateway.id} className="flex items-center space-x-3">
                      <RadioGroupItem value={gateway.id} id={gateway.id} />
                      <Label htmlFor={gateway.id} className="flex-1 cursor-pointer">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <gateway.icon className="h-5 w-5 text-primary" />
                            <div>
                              <div className="font-medium">{gateway.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {gateway.description}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {gateway.countries.map((country) => (
                              <Badge key={country} variant="secondary" className="text-xs">
                                {country}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex space-x-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handlePayment} 
              disabled={isProcessing}
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Pay Now
                </>
              )}
            </Button>
          </div>

          {/* Security Notice */}
          <div className="text-xs text-muted-foreground text-center">
            🔒 Your payment is secured by industry-standard encryption
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};