import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText, CreditCard, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { InvoicePaymentModal } from '@/components/accounting/InvoicePaymentModal';
import { downloadBrandedInvoicePdf, mapCanonicalSourceToPdfSource } from '@/services/brandedInvoicePdfService';
import { toast } from 'sonner';

interface InvoiceRecord {
  id: string;
  invoice_number: string;
  invoice_source: string;
  total: number;
  tax: number;
  subtotal: number;
  currency: string;
  status: string;
  issued_at: string | null;
  due_at: string | null;
  paid_at: string | null;
  notes: string | null;
  payer_id: string | null;
  source_reference_id: string | null;
}

function formatCurrency(amount: number, currency = 'NGN'): string {
  return `${currency}${new Intl.NumberFormat('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)}`;
}

function statusBadge(status: string) {
  switch (status) {
    case 'paid':
      return <Badge className="bg-primary/10 text-primary"><CheckCircle className="w-3 h-3 mr-1" />Paid</Badge>;
    case 'overdue':
      return <Badge variant="destructive"><AlertTriangle className="w-3 h-3 mr-1" />Overdue</Badge>;
    default:
      return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />{status}</Badge>;
  }
}

const InvoiceLookupPage: React.FC = () => {
  const { invoiceNumber } = useParams<{ invoiceNumber: string }>();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<InvoiceRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    if (invoiceNumber) {
      lookupInvoice(decodeURIComponent(invoiceNumber));
    }
  }, [invoiceNumber]);

  const lookupInvoice = async (number: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('v_all_invoices_canonical' as any)
        .select('*')
        .eq('invoice_number', number)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        setNotFound(true);
        return;
      }
      setInvoice(data as unknown as InvoiceRecord);
    } catch (err) {
      console.error('Invoice lookup error:', err);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!invoice) return;
    setDownloadingPdf(true);
    try {
      const source = mapCanonicalSourceToPdfSource(invoice.invoice_source);
      const ok = await downloadBrandedInvoicePdf({
        source,
        invoiceId: invoice.source_reference_id || invoice.id,
      });
      if (!ok) toast.error('Failed to download invoice PDF');
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader><Skeleton className="h-8 w-48" /><Skeleton className="h-4 w-64 mt-2" /></CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Helmet><title>Invoice Not Found | Workcentral</title></Helmet>
        <Card className="w-full max-w-lg text-center">
          <CardHeader>
            <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
            <CardTitle>Invoice Not Found</CardTitle>
            <CardDescription>
              The invoice you're looking for doesn't exist or may have been removed.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/')} variant="outline">Go to Homepage</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!invoice) return null;

  const isPaid = invoice.status === 'paid';
  const balanceDue = isPaid ? 0 : invoice.total;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Helmet>
        <title>Invoice {invoice.invoice_number} | Workcentral</title>
        <meta name="description" content={`View and pay invoice ${invoice.invoice_number}`} />
      </Helmet>

      <Card className="w-full max-w-lg">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-xl flex items-center gap-2">
                <FileText className="w-5 h-5" />
                {invoice.invoice_number}
              </CardTitle>
              <CardDescription className="mt-1">Workcentral Invoice</CardDescription>
            </div>
            {statusBadge(invoice.status)}
          </div>
        </CardHeader>

        <Separator />

        <CardContent className="pt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            {invoice.issued_at && (
              <div>
                <p className="text-muted-foreground">Invoice Date</p>
                <p className="font-medium">{format(new Date(invoice.issued_at), 'dd MMM yyyy')}</p>
              </div>
            )}
            {invoice.due_at && (
              <div>
                <p className="text-muted-foreground">Due Date</p>
                <p className="font-medium">{format(new Date(invoice.due_at), 'dd MMM yyyy')}</p>
              </div>
            )}
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(invoice.subtotal, invoice.currency)}</span>
            </div>
            {invoice.tax > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax</span>
                <span>{formatCurrency(invoice.tax, invoice.currency)}</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between font-bold">
              <span>Total</span>
              <span>{formatCurrency(invoice.total, invoice.currency)}</span>
            </div>
            {!isPaid && (
              <div className="flex justify-between font-bold text-destructive">
                <span>Balance Due</span>
                <span>{formatCurrency(balanceDue, invoice.currency)}</span>
              </div>
            )}
          </div>

          {invoice.notes && (
            <>
              <Separator />
              <div>
                <p className="text-sm text-muted-foreground mb-1">Notes</p>
                <p className="text-sm">{invoice.notes}</p>
              </div>
            </>
          )}

          <div className="flex flex-col gap-2 pt-2">
            {!isPaid && (
              <Button onClick={() => setPaymentModalOpen(true)} className="w-full">
                <CreditCard className="w-4 h-4 mr-2" />
                Pay Now
              </Button>
            )}
            <Button variant="outline" onClick={handleDownloadPdf} disabled={downloadingPdf} className="w-full">
              <FileText className="w-4 h-4 mr-2" />
              {downloadingPdf ? 'Generating PDF...' : 'Download Invoice PDF'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <InvoicePaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        invoice={{
          id: invoice.source_reference_id || invoice.id,
          invoice_number: invoice.invoice_number,
          total_amount: balanceDue,
          currency: invoice.currency,
        }}
      />
    </div>
  );
};

export default InvoiceLookupPage;
