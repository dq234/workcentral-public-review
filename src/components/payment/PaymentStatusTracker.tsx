import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  RefreshCw, 
  Download,
  CreditCard,
  AlertTriangle
} from 'lucide-react';

interface PaymentStatusTrackerProps {
  reference: string;
  onStatusUpdate?: (status: string) => void;
}

interface PaymentDetails {
  reference: string;
  status: string;
  amount: number;
  currency: string;
  gateway: string;
  customer_email: string;
  created_at: string;
  verified_at?: string;
  timeline: Array<{
    status: string;
    timestamp: string;
    message: string;
  }>;
}

const PaymentStatusTracker: React.FC<PaymentStatusTrackerProps> = ({
  reference,
  onStatusUpdate
}) => {
  const [payment, setPayment] = useState<PaymentDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    fetchPaymentStatus();
  }, [reference]);

  const fetchPaymentStatus = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('payment-status', {
        body: { reference, action: 'check' }
      });

      if (error) throw error;

      if (data.success) {
        setPayment(data.payment);
        onStatusUpdate?.(data.payment.status);
      } else {
        toast.error(data.error || 'Failed to fetch payment status');
      }
    } catch (error) {
      console.error('Error fetching payment status:', error);
      toast.error('Failed to fetch payment status');
    } finally {
      setLoading(false);
    }
  };

  const verifyPayment = async () => {
    setVerifying(true);
    try {
      const { data, error } = await supabase.functions.invoke('payment-status', {
        body: { reference, action: 'verify' }
      });

      if (error) throw error;

      if (data.success) {
        toast.success('Payment verification completed');
        fetchPaymentStatus();
      } else {
        toast.error(data.error || 'Payment verification failed');
      }
    } catch (error) {
      console.error('Error verifying payment:', error);
      toast.error('Failed to verify payment');
    } finally {
      setVerifying(false);
    }
  };

  const retryPayment = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('payment-status', {
        body: { reference, action: 'retry' }
      });

      if (error) throw error;

      if (data.success) {
        toast.success('Retry payment created');
        // You might want to redirect to new payment
      } else {
        toast.error(data.error || 'Failed to create retry payment');
      }
    } catch (error) {
      console.error('Error retrying payment:', error);
      toast.error('Failed to retry payment');
    }
  };

  const downloadInvoice = async () => {
    try {
      const { downloadBrandedInvoicePdf } = await import('@/services/brandedInvoicePdfService');
      toast.loading('Generating invoice PDF...', { id: 'invoice-pdf' });
      
      // Determine source from payment context
      const context = (payment as any)?.payment_context || 'booking';
      const source = context === 'virtual_office' ? 'vo' : context === 'coworking' ? 'coworking' : 'booking';
      
      // Try to find invoice ID from payment metadata
      const invoiceId = (payment as any)?.invoice_id || (payment as any)?.metadata?.invoice_id;
      if (!invoiceId) {
        toast.dismiss('invoice-pdf');
        toast.info('No invoice found for this payment');
        return;
      }
      
      const success = await downloadBrandedInvoicePdf({ source: source as any, invoiceId });
      toast.dismiss('invoice-pdf');
      if (success) {
        toast.success('Invoice PDF downloaded');
      } else {
        toast.error('Failed to generate invoice PDF');
      }
    } catch (error) {
      console.error('Error downloading invoice:', error);
      toast.error('Failed to download invoice');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'failed':
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'failed':
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <RefreshCw className="h-6 w-6 animate-spin" />
            <span className="ml-2">Loading payment status...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!payment) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            Payment not found
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {getStatusIcon(payment.status)}
              Payment Status
            </CardTitle>
            <CardDescription>
              Reference: {payment.reference}
            </CardDescription>
          </div>
          <Badge className={getStatusColor(payment.status)}>
            {payment.status.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Payment Details */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Amount</label>
            <p className="text-lg font-semibold">
              {payment.currency} {payment.amount.toLocaleString()}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Gateway</label>
            <p className="text-lg font-semibold capitalize">{payment.gateway}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Customer</label>
            <p className="text-sm">{payment.customer_email}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Created</label>
            <p className="text-sm">
              {new Date(payment.created_at).toLocaleString()}
            </p>
          </div>
        </div>

        <Separator />

        {/* Timeline */}
        <div>
          <h4 className="font-medium mb-3">Payment Timeline</h4>
          <div className="space-y-3">
            {payment.timeline.map((event, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="mt-1">
                  {getStatusIcon(event.status)}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{event.message}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(event.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          {payment.status === 'pending' && (
            <Button 
              onClick={verifyPayment} 
              disabled={verifying}
              variant="outline"
            >
              {verifying ? (
                <RefreshCw className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <CreditCard className="h-4 w-4 mr-2" />
              )}
              Verify Payment
            </Button>
          )}
          
          {payment.status === 'failed' && (
            <Button onClick={retryPayment} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry Payment
            </Button>
          )}
          
          {payment.status === 'completed' && (
            <Button onClick={downloadInvoice} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Download Invoice
            </Button>
          )}
          
          <Button onClick={fetchPaymentStatus} variant="ghost" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default PaymentStatusTracker;