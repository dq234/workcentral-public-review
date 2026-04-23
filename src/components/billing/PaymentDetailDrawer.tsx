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
import {
  Download, CreditCard, CheckCircle, Clock, AlertCircle,
  FileText, Loader2, RotateCcw, Building2, Calendar, User, Mail, Hash
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface PaymentRecord {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  status: string;
  payment_context: string;
  created_at: string;
  customer_email: string | null;
  customer_name: string | null;
  refund_status: string | null;
  refund_reference: string | null;
}

interface Props {
  payment: PaymentRecord | null;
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
    case 'completed':
    case 'verified':
      return { icon: CheckCircle, label: 'Completed', className: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' };
    case 'pending':
    case 'processing':
      return { icon: Clock, label: status === 'processing' ? 'Processing' : 'Pending', className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' };
    case 'failed':
    case 'cancelled':
      return { icon: AlertCircle, label: status === 'cancelled' ? 'Cancelled' : 'Failed', className: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' };
    default:
      return { icon: FileText, label: status, className: 'bg-muted text-muted-foreground' };
  }
};

const CONTEXT_LABELS: Record<string, string> = {
  room_booking: 'Room Booking',
  coworking_booking: 'Coworking Booking',
  virtual_office: 'Virtual Office',
  virtual_office_subscription: 'Virtual Office',
  private_office_lease: 'Private Office',
  saas_subscription: 'SaaS Subscription',
  training_enrollment: 'Training',
  general_invoice: 'Invoice Payment',
  booking: 'Room Booking',
};

const PaymentDetailDrawer: React.FC<Props> = ({ payment, open, onOpenChange }) => {
  const [downloadingReceipt, setDownloadingReceipt] = useState(false);

  if (!payment) return null;

  const statusConfig = getStatusConfig(payment.status);
  const StatusIcon = statusConfig.icon;
  const contextLabel = CONTEXT_LABELS[payment.payment_context] || payment.payment_context?.replace(/_/g, ' ') || 'Payment';

  const handleDownloadReceipt = async () => {
    if (!payment.reference) return;
    setDownloadingReceipt(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-receipt', {
        body: { reference: payment.reference },
      });

      if (error) throw error;

      const base64Data = data?.pdf_base64 || data?.pdf;
      if (!base64Data) throw new Error('No PDF data returned');

      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = data?.filename || `Receipt-${payment.reference}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success('Receipt downloaded');
    } catch (err: any) {
      console.error('Receipt download error:', err);
      toast.error('Could not generate receipt. Please try again.');
    } finally {
      setDownloadingReceipt(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-lg">Payment Details</SheetTitle>
            <Badge className={statusConfig.className}>
              <StatusIcon className="h-3.5 w-3.5 mr-1" />
              {statusConfig.label}
            </Badge>
          </div>
        </SheetHeader>

        <div className="space-y-6">
          {/* Amount Hero */}
          <div className="rounded-xl border bg-card p-6 text-center">
            <p className="text-sm text-muted-foreground mb-1">Amount</p>
            <p className="text-3xl font-bold text-primary">
              {formatCurrency(payment.amount, payment.currency)}
            </p>
            <Badge variant="outline" className="mt-2">
              <Building2 className="h-3 w-3 mr-1" />
              {contextLabel}
            </Badge>
          </div>

          {/* Details Grid */}
          <div className="space-y-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Transaction Info</p>

            <div className="grid gap-3">
              <DetailRow icon={<Hash className="h-4 w-4" />} label="Reference" value={payment.reference} />
              <DetailRow icon={<Calendar className="h-4 w-4" />} label="Date" value={format(parseISO(payment.created_at), 'MMM d, yyyy · h:mm a')} />
              {payment.customer_name && (
                <DetailRow icon={<User className="h-4 w-4" />} label="Customer" value={payment.customer_name} />
              )}
              {payment.customer_email && (
                <DetailRow icon={<Mail className="h-4 w-4" />} label="Email" value={payment.customer_email} />
              )}
              <DetailRow icon={<CreditCard className="h-4 w-4" />} label="Context" value={contextLabel} />
            </div>
          </div>

          {/* Refund Status */}
          {payment.refund_status && (
            <>
              <Separator />
              <div className="space-y-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Refund Info</p>
                <div className="rounded-lg border border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/30 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <RotateCcw className="h-4 w-4 text-orange-600" />
                    <span className="font-medium text-sm capitalize">{payment.refund_status}</span>
                  </div>
                  {payment.refund_reference && (
                    <p className="text-xs text-muted-foreground">
                      Refund Ref: {payment.refund_reference}
                    </p>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Timeline */}
          <Separator />
          <div className="space-y-3">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Timeline</p>
            <div className="space-y-3">
              <TimelineItem
                label="Payment Initiated"
                date={payment.created_at}
                icon={<CreditCard className="h-3.5 w-3.5" />}
                active
              />
              {payment.status === 'completed' && (
                <TimelineItem
                  label="Payment Verified"
                  date={payment.created_at}
                  icon={<CheckCircle className="h-3.5 w-3.5" />}
                  active
                  highlight
                />
              )}
              {payment.status === 'failed' && (
                <TimelineItem
                  label="Payment Failed"
                  date={payment.created_at}
                  icon={<AlertCircle className="h-3.5 w-3.5" />}
                  active
                />
              )}
              {payment.refund_status && (
                <TimelineItem
                  label={`Refund ${payment.refund_status}`}
                  date={payment.created_at}
                  icon={<RotateCcw className="h-3.5 w-3.5" />}
                  active
                />
              )}
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex gap-2">
            {payment.status === 'completed' && (
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleDownloadReceipt}
                disabled={downloadingReceipt}
              >
                {downloadingReceipt ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Download className="h-4 w-4 mr-2" />
                )}
                {downloadingReceipt ? 'Generating...' : 'Download Receipt'}
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

const DetailRow: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="flex items-start gap-3 p-3 rounded-lg border bg-muted/30">
    <div className="text-muted-foreground mt-0.5">{icon}</div>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium break-all">{value}</p>
    </div>
  </div>
);

const TimelineItem: React.FC<{
  label: string;
  date: string;
  icon: React.ReactNode;
  active: boolean;
  highlight?: boolean;
}> = ({ label, date, icon, active, highlight }) => (
  <div className="flex items-center gap-3">
    <div className={`p-1.5 rounded-full ${
      highlight ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
      active ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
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

export default PaymentDetailDrawer;
