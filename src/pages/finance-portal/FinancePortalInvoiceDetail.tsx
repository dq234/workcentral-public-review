import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calendar, Hash, Download, CreditCard } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const fmt = (amount: number, currency: string) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: currency || 'NGN' }).format(amount);

const statusColor = (status: string) => {
  switch (status) {
    case 'paid': return 'default' as const;
    case 'overdue': return 'destructive' as const;
    default: return 'secondary' as const;
  }
};

const FinancePortalInvoiceDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<any>(null);
  const [lineItems, setLineItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [paying, setPaying] = useState(false);

  const session = (() => {
    try {
      const raw = localStorage.getItem('financePortalSession');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  })();

  // 1. PDF download
  const handleDownloadPdf = async () => {
    if (!session) return;
    setDownloadingPdf(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/finance-portal-pdf?invoice_id=${id}`, {
        headers: { 'x-portal-token': session.token, 'apikey': SUPABASE_ANON_KEY },
      });
      const data = await res.json();
      if (data.error) { toast.error(data.error); return; }
      const blob = new Blob(
        [Uint8Array.from(atob(data.pdf_base64), c => c.charCodeAt(0))],
        { type: 'application/pdf' }
      );
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = data.filename || `invoice-${id}.pdf`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (err) {
      console.error(err);
      toast.error('Failed to download PDF.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  // 2. Pay Now → redirect to Paystack
  const handlePayNow = async () => {
    if (!session) return;
    setPaying(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/finance-portal-payment`, {
        method: 'POST',
        headers: {
          'x-portal-token': session.token,
          'apikey': SUPABASE_ANON_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ invoice_id: id }),
      });
      const data = await res.json();
      if (data.error) { toast.error(data.error); setPaying(false); return; }
      window.location.href = data.redirectUrl;
    } catch (err) {
      console.error(err);
      toast.error('Failed to initiate payment.');
      setPaying(false);
    }
  };

  // 3. Verify payment on return (?reference=)
  useEffect(() => {
    const reference = new URLSearchParams(window.location.search).get('reference');
    if (reference && session) {
      fetch(`${SUPABASE_URL}/functions/v1/finance-portal-verify-payment`, {
        method: 'POST',
        headers: {
          'x-portal-token': session.token,
          'apikey': SUPABASE_ANON_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ invoice_id: id, reference }),
      })
        .then(r => r.json())
        .then(d => {
          if (d.verified) {
            toast.success('Payment verified successfully!');
            // Reload invoice data to reflect new status
            window.history.replaceState({}, '', window.location.pathname);
            fetchInvoiceDetail();
          } else if (d.error) {
            toast.error(d.error);
          }
        })
        .catch(() => toast.error('Could not verify payment.'));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchInvoiceDetail = async () => {
    if (!session) return;
    try {
      setLoading(true);
      const url = `${SUPABASE_URL}/functions/v1/finance-portal-data?view=invoice_detail&invoice_id=${id}`;
      const res = await fetch(url, {
        headers: { 'x-portal-token': session.token, 'apikey': SUPABASE_ANON_KEY },
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setInvoice(data.invoice);
        setLineItems(data.lineItems || []);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load invoice details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!session) { navigate('/finance-portal', { replace: true }); return; }
    if (new Date(session.expiresAt) < new Date()) {
      localStorage.removeItem('financePortalSession');
      navigate('/finance-portal', { replace: true });
      return;
    }
    fetchInvoiceDetail();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const balanceDue = invoice
    ? (invoice.balance_due ?? (invoice.total_amount || invoice.amount) - (invoice.amount_paid || 0))
    : 0;

  return (
    <>
      <Helmet><title>{invoice?.invoice_number || 'Invoice'} | Finance Portal</title></Helmet>
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card">
          <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/finance-portal/invoices')}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Back to Invoices
            </Button>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-8">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : error ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-destructive">{error}</p>
              </CardContent>
            </Card>
          ) : invoice ? (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-2xl flex items-center gap-2">
                      <Hash className="h-5 w-5 text-muted-foreground" />
                      {invoice.invoice_number || 'Draft Invoice'}
                    </CardTitle>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Issued: {new Date(invoice.invoice_date).toLocaleDateString()}
                      </span>
                      <span>Due: {new Date(invoice.due_date).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleDownloadPdf} disabled={downloadingPdf}>
                      <Download className="h-4 w-4 mr-1" />
                      {downloadingPdf ? 'Downloading…' : 'PDF'}
                    </Button>
                    {balanceDue > 0 && invoice.status !== 'paid' && (
                      <Button size="sm" onClick={handlePayNow} disabled={paying}>
                        <CreditCard className="h-4 w-4 mr-1" />
                        {paying ? 'Redirecting…' : 'Pay Now'}
                      </Button>
                    )}
                    <Badge variant={statusColor(invoice.status)} className="text-sm">
                      {invoice.status}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Line Items */}
                {lineItems.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-foreground mb-3">Line Items</h3>
                    <div className="border rounded-lg overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-muted/50">
                          <tr>
                            <th className="text-left p-3 font-medium text-muted-foreground">Description</th>
                            <th className="text-right p-3 font-medium text-muted-foreground">Qty</th>
                            <th className="text-right p-3 font-medium text-muted-foreground">Rate</th>
                            <th className="text-right p-3 font-medium text-muted-foreground">Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {lineItems.map((item: any, idx: number) => (
                            <tr key={idx} className="border-t">
                              <td className="p-3 text-foreground">{item.description || item.name || '-'}</td>
                              <td className="p-3 text-right text-foreground">{item.quantity || 1}</td>
                              <td className="p-3 text-right text-foreground">{fmt(item.unit_price || item.rate || 0, invoice.currency)}</td>
                              <td className="p-3 text-right font-medium text-foreground">{fmt(item.amount || item.total || 0, invoice.currency)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <Separator />

                {/* Totals */}
                <div className="flex justify-end">
                  <div className="w-64 space-y-2">
                    {invoice.amount && invoice.total_amount && invoice.amount !== invoice.total_amount && (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Subtotal</span>
                          <span className="text-foreground">{fmt(invoice.amount, invoice.currency)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Tax</span>
                          <span className="text-foreground">{fmt(invoice.total_amount - invoice.amount, invoice.currency)}</span>
                        </div>
                        <Separator />
                      </>
                    )}
                    <div className="flex justify-between font-bold text-lg">
                      <span className="text-foreground">Total</span>
                      <span className="text-foreground">{fmt(invoice.total_amount || invoice.amount, invoice.currency)}</span>
                    </div>
                    {balanceDue > 0 && invoice.status !== 'paid' && (
                      <div className="flex justify-between text-sm font-medium text-destructive">
                        <span>Balance Due</span>
                        <span>{fmt(balanceDue, invoice.currency)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </main>
      </div>
    </>
  );
};

export default FinancePortalInvoiceDetail;
