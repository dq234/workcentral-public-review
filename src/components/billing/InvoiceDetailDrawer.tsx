import React, { useState } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Download, Building2, Calendar, CreditCard, FileText, CheckCircle, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { InvoicePaymentModal } from '@/components/accounting/InvoicePaymentModal';

export interface CanonicalInvoiceRecord {
  id: string;
  invoice_number: string;
  invoice_source: string;
  source_reference_id: string | null;
  payer_id: string;
  payer_type: string;
  total: number;
  tax: number;
  subtotal: number;
  currency: string;
  status: string;
  issued_at: string | null;
  due_at: string | null;
  paid_at: string | null;
  pdf_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface InvoiceLineItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
  vat?: number;
}

interface InvoiceDetail {
  customerName: string | null;
  customerEmail: string | null;
  lineItems: InvoiceLineItem[];
  companyName: string;
  companyAddress: string;
}

interface Props {
  invoice: CanonicalInvoiceRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const formatCurrency = (amount: number, currency: string = 'NGN') =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(amount);

const getStatusConfig = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'paid':
    case 'completed':
      return { icon: CheckCircle, label: 'Paid', className: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' };
    case 'pending':
    case 'open':
    case 'sent':
      return { icon: Clock, label: 'Pending', className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' };
    case 'overdue':
    case 'failed':
      return { icon: AlertCircle, label: 'Overdue', className: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' };
    default:
      return { icon: FileText, label: status, className: 'bg-muted text-muted-foreground' };
  }
};

const SOURCE_LABELS: Record<string, string> = {
  virtual_office: 'Virtual Office',
  booking: 'Room Booking',
  subscription: 'Subscription',
  finance: 'Finance',
  coworking: 'Coworking',
  private_office: 'Private Office',
};

/** Fetches enriched detail for a given canonical invoice */
function useInvoiceDetail(invoice: CanonicalInvoiceRecord | null) {
  return useQuery({
    queryKey: ['invoice-detail', invoice?.id, invoice?.invoice_source],
    queryFn: async (): Promise<InvoiceDetail> => {
      if (!invoice) throw new Error('No invoice');

      let customerName: string | null = null;
      let customerEmail: string | null = null;
      let lineItems: InvoiceLineItem[] = [];

      // Resolve customer info + line items based on source
      if (invoice.invoice_source === 'booking' && invoice.source_reference_id) {
        const { data: booking } = await supabase
          .from('resource_bookings')
          .select('guest_name, guest_email, total_amount, pricing_breakdown, resource_id, start_date, duration_value, duration_type')
          .eq('id', invoice.source_reference_id)
          .maybeSingle();

        if (booking) {
          customerName = booking.guest_name;
          customerEmail = booking.guest_email;

          // Try to get resource name
          let resourceName = 'Room Booking';
          if (booking.resource_id) {
            const { data: res } = await supabase
              .from('workspace_resources')
              .select('name')
              .eq('id', booking.resource_id)
              .maybeSingle();
            if (res) resourceName = res.name;
          }

          // Synthesize line item from booking data
          const pricingData = booking.pricing_breakdown as any;
          if (pricingData?.items && Array.isArray(pricingData.items)) {
            lineItems = pricingData.items.map((item: any) => ({
              description: item.description || resourceName,
              quantity: item.quantity || 1,
              unit_price: item.unit_price || Number(booking.total_amount),
              total: item.total_amount || Number(booking.total_amount),
            }));
          } else {
            lineItems = [{
              description: `${resourceName} — ${booking.duration_value || 1} ${booking.duration_type || 'hour'}(s)`,
              quantity: 1,
              unit_price: Number(booking.total_amount),
              total: Number(booking.total_amount),
            }];
          }
        }
      } else if (invoice.invoice_source === 'virtual_office' && invoice.source_reference_id) {
        // VO: get customer + parse line_items JSONB
        const { data: voInvoice } = await supabase
          .from('vo_invoices')
          .select('customer_id, line_items')
          .eq('id', invoice.id)
          .maybeSingle();

        if (voInvoice) {
          const { data: voCust } = await supabase
            .from('vo_customers')
            .select('first_name, last_name, email')
            .eq('id', voInvoice.customer_id)
            .maybeSingle();

          if (voCust) {
            customerName = [voCust.first_name, voCust.last_name].filter(Boolean).join(' ');
            customerEmail = voCust.email;
          }

          const items = voInvoice.line_items as any;
          if (Array.isArray(items)) {
            lineItems = items.map((li: any) => ({
              description: li.description || li.name || 'Service',
              quantity: li.quantity || 1,
              unit_price: li.unit_price || li.subtotal || 0,
              total: li.total || li.subtotal || 0,
              vat: li.vat || 0,
            }));
          }
        }
      } else if (invoice.invoice_source === 'finance') {
        // Finance invoices: check finance_invoice_items
        const { data: fiItems } = await supabase
          .from('finance_invoice_items')
          .select('description, quantity, unit_price, total_amount')
          .eq('invoice_id', invoice.id);

        if (fiItems && fiItems.length > 0) {
          lineItems = fiItems.map((fi: any) => ({
            description: fi.description || 'Service',
            quantity: fi.quantity || 1,
            unit_price: fi.unit_price || 0,
            total: fi.total_amount || 0,
          }));
        }

        // Resolve customer from finance_customers
        if (invoice.payer_id) {
          const { data: fc } = await (supabase
            .from('finance_customers')
            .select('first_name, last_name, email')
            .eq('id', invoice.payer_id)
            .maybeSingle() as any);
          if (fc) {
            customerName = [fc.first_name, fc.last_name].filter(Boolean).join(' ');
            customerEmail = fc.email;
          }
        }
      }

      // If no customer found yet and payer_id exists, try profiles
      if (!customerName && invoice.payer_id) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('first_name, last_name, email')
          .eq('id', invoice.payer_id)
          .maybeSingle();
        if (profile) {
          customerName = [profile.first_name, profile.last_name].filter(Boolean).join(' ');
          customerEmail = profile.email;
        }
      }

      // If still no line items, synthesize from total
      if (lineItems.length === 0) {
        lineItems = [{
          description: SOURCE_LABELS[invoice.invoice_source] || 'Service',
          quantity: 1,
          unit_price: Number(invoice.subtotal),
          total: Number(invoice.subtotal),
        }];
      }

      // Company info (hardcoded fallback; could come from workspace_billing_config)
      let companyName = 'WorkCentral';
      let companyAddress = 'Lagos, Nigeria';

      const { data: billingConfig } = await supabase
        .from('workspace_billing_config')
        .select('company_name, company_address_line1, company_state, company_country')
        .limit(1)
        .maybeSingle();

      if (billingConfig) {
        companyName = billingConfig.company_name || companyName;
        companyAddress = [billingConfig.company_address_line1, billingConfig.company_state, billingConfig.company_country].filter(Boolean).join(', ') || companyAddress;
      }

      return { customerName, customerEmail, lineItems, companyName, companyAddress };
    },
    enabled: !!invoice,
    staleTime: 60_000,
  });
}

const InvoiceDetailDrawer: React.FC<Props> = ({ invoice, open, onOpenChange }) => {
  const { data: detail, isLoading } = useInvoiceDetail(open ? invoice : null);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  if (!invoice) return null;

  const statusConfig = getStatusConfig(invoice.status);
  const StatusIcon = statusConfig.icon;

  const handleDownloadPdf = async () => {
    if (invoice.pdf_url) {
      window.open(invoice.pdf_url, '_blank');
      return;
    }

    // Generate PDF on-demand via edge function
    setGeneratingPdf(true);
    try {
      const sourceMap: Record<string, string> = {
        virtual_office: 'vo',
        booking: 'canonical',
        subscription: 'canonical',
        finance: 'finance',
        coworking: 'coworking',
        private_office: 'private_office',
      };

      const { data, error } = await supabase.functions.invoke('generate-branded-invoice-pdf', {
        body: {
          source: sourceMap[invoice.invoice_source] || 'canonical',
          invoice_id: invoice.id,
        },
      });

      if (error || !data?.pdf_base64) {
        throw new Error(error?.message || data?.error || 'PDF generation failed');
      }

      // Convert base64 to blob and download
      const byteCharacters = atob(data.pdf_base64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = data.filename || `Invoice-${invoice.invoice_number}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success('Invoice PDF downloaded');
    } catch (err: any) {
      console.error('PDF generation error:', err);
      toast.error('Could not generate PDF. Please try again.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <>
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-xl font-bold">
              {invoice.invoice_number}
            </SheetTitle>
            <Badge className={statusConfig.className}>
              <StatusIcon className="h-3 w-3 mr-1" />
              {statusConfig.label}
            </Badge>
          </div>
          <Badge variant="outline" className="w-fit text-xs">
            {SOURCE_LABELS[invoice.invoice_source] || invoice.invoice_source}
          </Badge>
        </SheetHeader>

        {isLoading ? (
          <div className="space-y-4 pt-4">
            <Skeleton className="h-20" />
            <Skeleton className="h-40" />
            <Skeleton className="h-24" />
          </div>
        ) : (
          <div className="space-y-6 pt-2">
            {/* Company & Bill-To */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">From</p>
                <div className="flex items-center gap-2 mb-1">
                  <Building2 className="h-4 w-4 text-primary" />
                  <p className="font-semibold text-sm">{detail?.companyName}</p>
                </div>
                <p className="text-xs text-muted-foreground">{detail?.companyAddress}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Bill To</p>
                <p className="font-semibold text-sm">{detail?.customerName || 'Customer'}</p>
                {detail?.customerEmail && (
                  <p className="text-xs text-muted-foreground">{detail.customerEmail}</p>
                )}
              </div>
            </div>

            <Separator />

            {/* Dates */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <p className="text-xs text-muted-foreground">Invoice Date</p>
                <p className="text-sm font-medium flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                  {invoice.issued_at ? format(parseISO(invoice.issued_at), 'MMM d, yyyy') : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Due Date</p>
                <p className="text-sm font-medium">
                  {invoice.due_at ? format(parseISO(invoice.due_at), 'MMM d, yyyy') : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Paid Date</p>
                <p className="text-sm font-medium">
                  {invoice.paid_at ? format(parseISO(invoice.paid_at), 'MMM d, yyyy') : '—'}
                </p>
              </div>
            </div>

            <Separator />

            {/* Line Items Table */}
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Items</p>
              <div className="rounded-lg border overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50">
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Description</th>
                      <th className="text-right py-2 px-3 font-medium text-muted-foreground w-16">Qty</th>
                      <th className="text-right py-2 px-3 font-medium text-muted-foreground">Rate</th>
                      <th className="text-right py-2 px-3 font-medium text-muted-foreground">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail?.lineItems.map((item, idx) => (
                      <tr key={idx} className="border-t border-border/50">
                        <td className="py-2.5 px-3 text-foreground">{item.description}</td>
                        <td className="py-2.5 px-3 text-right text-muted-foreground">{item.quantity}</td>
                        <td className="py-2.5 px-3 text-right text-muted-foreground">
                          {formatCurrency(item.unit_price, invoice.currency)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-medium">
                          {formatCurrency(item.total, invoice.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Totals */}
            <div className="rounded-lg bg-muted/30 border p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(Number(invoice.subtotal), invoice.currency)}</span>
              </div>
              {Number(invoice.tax) > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax / VAT</span>
                  <span>{formatCurrency(Number(invoice.tax), invoice.currency)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span className="text-primary">{formatCurrency(Number(invoice.total), invoice.currency)}</span>
              </div>
            </div>

            {/* Notes */}
            {invoice.notes && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Notes</p>
                <p className="text-sm text-muted-foreground bg-muted/30 rounded-lg p-3 border">
                  {invoice.notes}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                className="flex-1"
                variant="outline"
                onClick={handleDownloadPdf}
                disabled={generatingPdf}
              >
                {generatingPdf ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Download className="h-4 w-4 mr-2" />
                )}
                {generatingPdf ? 'Generating...' : 'Download PDF'}
              </Button>
              {['pending', 'open', 'sent', 'overdue'].includes(invoice.status?.toLowerCase()) && (
                <Button variant="default" className="flex-1" onClick={() => setPaymentModalOpen(true)}>
                  <CreditCard className="h-4 w-4 mr-2" />
                  Pay Now
                </Button>
              )}
            </div>

            {/* Payment Timeline */}
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Timeline</p>
              <div className="space-y-3">
                <TimelineItem
                  label="Invoice Created"
                  date={invoice.created_at}
                  icon={<FileText className="h-3.5 w-3.5" />}
                  active
                />
                {invoice.issued_at && (
                  <TimelineItem
                    label="Invoice Issued"
                    date={invoice.issued_at}
                    icon={<Calendar className="h-3.5 w-3.5" />}
                    active
                  />
                )}
                {invoice.paid_at && (
                  <TimelineItem
                    label="Payment Received"
                    date={invoice.paid_at}
                    icon={<CheckCircle className="h-3.5 w-3.5" />}
                    active
                    highlight
                  />
                )}
                {!invoice.paid_at && invoice.due_at && (
                  <TimelineItem
                    label="Payment Due"
                    date={invoice.due_at}
                    icon={<Clock className="h-3.5 w-3.5" />}
                    active={false}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>

    <InvoicePaymentModal
      isOpen={paymentModalOpen}
      onClose={() => setPaymentModalOpen(false)}
      invoice={{
        id: invoice.id,
        invoice_number: invoice.invoice_number,
        total_amount: Number(invoice.total),
        currency: invoice.currency || 'NGN',
        customer: detail ? {
          name: detail.customerName || 'Customer',
          email: detail.customerEmail || '',
        } : undefined,
      }}
    />
    </>
  );
};

const TimelineItem: React.FC<{
  label: string;
  date: string;
  icon: React.ReactNode;
  active: boolean;
  highlight?: boolean;
}> = ({ label, date, icon, active, highlight }) => (
  <div className="flex items-center gap-3">
    <div className={`p-1.5 rounded-full border ${
      highlight ? 'bg-green-100 border-green-300 text-green-700 dark:bg-green-900/30 dark:border-green-700 dark:text-green-400' :
      active ? 'bg-primary/10 border-primary/30 text-primary' :
      'bg-muted border-border text-muted-foreground'
    }`}>
      {icon}
    </div>
    <div className="flex-1">
      <p className={`text-sm ${active ? 'font-medium' : 'text-muted-foreground'}`}>{label}</p>
    </div>
    <p className="text-xs text-muted-foreground">
      {date ? format(parseISO(date), 'MMM d, yyyy') : '—'}
    </p>
  </div>
);

export default InvoiceDetailDrawer;
