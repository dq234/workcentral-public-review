import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, XCircle, Clock, CreditCard } from 'lucide-react';
import { InvoicePaymentModal } from '@/components/accounting/InvoicePaymentModal';
import { invoicePaymentService } from '@/services/invoicePaymentService';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface Invoice {
  id: string;
  invoice_number: string;
  total_amount: number;
  currency: string;
  status: string;
  invoice_date: string;
  due_date: string;
  notes?: string;
  customer?: {
    name: string;
    email: string;
    address?: string;
  };
  items?: Array<{
    description: string;
    quantity: number;
    unit_price: number;
    total_amount: number;
  }>;
}

const InvoicePaymentPage: React.FC = () => {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'success' | 'failed' | null>(null);

  useEffect(() => {
    if (invoiceId) {
      fetchInvoice();
    }

    // Check for payment verification from URL params
    const reference = searchParams.get('reference');
    const status = searchParams.get('status');
    
    if (reference) {
      handlePaymentReturn(reference, status);
    }
  }, [invoiceId, searchParams]);

  const fetchInvoice = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('finance_invoices')
        .select(`
          *,
          customer:finance_customers(name, email, address),
          items:finance_invoice_items(*)
        `)
        .eq('id', invoiceId)
        .single();

      if (error) throw error;

      if (data) {
        const customerData = data.customer as any;
        setInvoice({
          ...data,
          currency: 'USD', // Default currency since it's not in the database yet
          customer: customerData ? {
            name: customerData.name || customerData.business_name || customerData.contact_person || 'Unknown Customer',
            email: customerData.email || '',
            address: customerData.address || ''
          } : {
            name: 'Unknown Customer',
            email: '',
            address: ''
          },
          items: data.items || []
        });
      }
    } catch (error) {
      console.error('Error fetching invoice:', error);
      toast.error('Invoice not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentReturn = async (reference: string, status: string | null) => {
    if (!invoiceId) return;

    try {
      if (status === 'success' || status === 'completed') {
        setPaymentStatus('success');
        toast.success('Payment successful! The invoice has been paid.');
        
        // Verify payment and update invoice
        const verified = await invoicePaymentService.verifyInvoicePayment(reference, invoiceId);
        if (verified) {
          fetchInvoice(); // Refresh invoice to show updated status
        }
      } else if (status === 'cancelled' || status === 'failed') {
        setPaymentStatus('failed');
        toast.error('Payment was cancelled or failed.');
      } else {
        // Try to verify payment
        const verified = await invoicePaymentService.verifyInvoicePayment(reference, invoiceId);
        if (verified) {
          setPaymentStatus('success');
          toast.success('Payment verified successfully!');
          fetchInvoice();
        } else {
          setPaymentStatus('pending');
        }
      }
    } catch (error) {
      console.error('Error handling payment return:', error);
      setPaymentStatus('failed');
    }
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase()
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
            <CheckCircle className="w-3 h-3 mr-1" />
            PAID
          </Badge>
        );
      case 'overdue':
        return (
          <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">
            <XCircle className="w-3 h-3 mr-1" />
            OVERDUE
          </Badge>
        );
      default:
        return (
          <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">
            <Clock className="w-3 h-3 mr-1" />
            PENDING
          </Badge>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading invoice...</p>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Invoice Not Found</h2>
              <p className="text-muted-foreground mb-4">
                The invoice you're looking for doesn't exist or has been removed.
              </p>
              <Button onClick={() => navigate('/')}>Go Home</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Payment Status Alert */}
          {paymentStatus && (
            <Card className={`mb-6 ${
              paymentStatus === 'success' ? 'border-green-200 bg-green-50' :
              paymentStatus === 'failed' ? 'border-red-200 bg-red-50' :
              'border-yellow-200 bg-yellow-50'
            }`}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  {paymentStatus === 'success' && <CheckCircle className="h-6 w-6 text-green-600" />}
                  {paymentStatus === 'failed' && <XCircle className="h-6 w-6 text-red-600" />}
                  {paymentStatus === 'pending' && <Clock className="h-6 w-6 text-yellow-600" />}
                  <div>
                    <h3 className="font-semibold">
                      {paymentStatus === 'success' && 'Payment Successful'}
                      {paymentStatus === 'failed' && 'Payment Failed'}
                      {paymentStatus === 'pending' && 'Payment Pending'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {paymentStatus === 'success' && 'Your payment has been processed successfully.'}
                      {paymentStatus === 'failed' && 'Your payment could not be processed. Please try again.'}
                      {paymentStatus === 'pending' && 'Your payment is being processed.'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Invoice Card */}
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <CardTitle className="text-2xl">Invoice {invoice.invoice_number}</CardTitle>
                  <CardDescription>
                    Issued on {format(new Date(invoice.invoice_date), 'MMMM dd, yyyy')}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-4">
                  {getStatusBadge(invoice.status)}
                  {invoice.status !== 'paid' && (
                    <Button onClick={() => setPaymentModalOpen(true)}>
                      <CreditCard className="w-4 h-4 mr-2" />
                      Pay Now
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Customer Information */}
              {invoice.customer && (
                <div>
                  <h3 className="font-semibold mb-2">Bill To:</h3>
                  <div className="text-sm">
                    <p className="font-medium">{invoice.customer.name}</p>
                    <p className="text-muted-foreground">{invoice.customer.email}</p>
                    {invoice.customer.address && (
                      <p className="text-muted-foreground">{invoice.customer.address}</p>
                    )}
                  </div>
                </div>
              )}

              <Separator />

              {/* Invoice Items */}
              {invoice.items && invoice.items.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-4">Items:</h3>
                  <div className="space-y-2">
                    {invoice.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                        <div className="flex-1">
                          <p className="font-medium">{item.description}</p>
                          <p className="text-sm text-muted-foreground">
                            Qty: {item.quantity} × {formatCurrency(item.unit_price, invoice.currency)}
                          </p>
                        </div>
                        <div className="font-medium">
                          {formatCurrency(item.total_amount, invoice.currency)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Separator />

              {/* Total */}
              <div className="flex justify-between items-center text-lg font-bold">
                <span>Total Amount:</span>
                <span>{formatCurrency(invoice.total_amount, invoice.currency)}</span>
              </div>

              {/* Due Date */}
              <div className="text-sm text-muted-foreground">
                Due Date: {format(new Date(invoice.due_date), 'MMMM dd, yyyy')}
              </div>

              {/* Notes */}
              {invoice.notes && (
                <div>
                  <h3 className="font-semibold mb-2">Notes:</h3>
                  <p className="text-sm text-muted-foreground">{invoice.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Payment Modal */}
      <InvoicePaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        invoice={invoice}
      />
    </div>
  );
};

export default InvoicePaymentPage;