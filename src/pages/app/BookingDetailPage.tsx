import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Calendar, Clock, MapPin, CreditCard, FileText, Download, CheckCircle, XCircle, AlertCircle, User, Ban } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { toast } from 'sonner';
import { cancelResourceBooking } from '@/services/workspace/booking/bookingCancellationService';
import { useQueryClient } from '@tanstack/react-query';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
  confirmed: { color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300', icon: <CheckCircle className="h-4 w-4" /> },
  pending: { color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300', icon: <AlertCircle className="h-4 w-4" /> },
  pending_payment: { color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300', icon: <AlertCircle className="h-4 w-4" /> },
  checked_in: { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300', icon: <CheckCircle className="h-4 w-4" /> },
  completed: { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300', icon: <CheckCircle className="h-4 w-4" /> },
  cancelled: { color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300', icon: <XCircle className="h-4 w-4" /> },
  expired: { color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300', icon: <Clock className="h-4 w-4" /> },
  no_show: { color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300', icon: <XCircle className="h-4 w-4" /> },
};

const BookingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [cancelling, setCancelling] = React.useState(false);

  const handleCancelBooking = async () => {
    if (!id || !user) return;
    setCancelling(true);
    const success = await cancelResourceBooking(id, user.id);
    setCancelling(false);
    if (success) {
      queryClient.invalidateQueries({ queryKey: ['booking-detail', id] });
      queryClient.invalidateQueries({ queryKey: ['customer-bookings'] });
    }
  };

  // Fetch booking
  const { data: booking, isLoading: bookingLoading } = useQuery({
    queryKey: ['booking-detail', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('resource_bookings')
        .select(`
          *,
          workspace_resources (
            id, name, service_category, location_id, description
          )
        `)
        .eq('id', id!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id && !!user,
  });

  // Fetch payments for this booking
  const { data: payments } = useQuery({
    queryKey: ['booking-payments', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('booking_payments')
        .select('*')
        .eq('booking_id', id!)
        .eq('is_orphan', false)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!id && !!user,
  });

  // Fetch invoice for this booking
  const { data: invoice } = useQuery({
    queryKey: ['booking-invoice', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('invoices')
        .select(`
          *,
          invoice_items (*)
        `)
        .eq('booking_id', id!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!id && !!user,
  });

  // Also check billing_invoices for PDF
  const { data: billingInvoice } = useQuery({
    queryKey: ['billing-invoice', id],
    queryFn: async () => {
      if (!booking?.booking_reference) return null;
      const { data, error } = await supabase
        .from('billing_invoices')
        .select('id, invoice_number, pdf_url, status, total')
        .or(`invoice_number.eq.${booking.booking_reference},invoice_number.ilike.%${booking.booking_reference}%`)
        .maybeSingle();
      if (error) return null;
      return data;
    },
    enabled: !!booking?.booking_reference,
  });

  const handleDownloadInvoice = async () => {
    const pdfUrl = billingInvoice?.pdf_url;
    if (pdfUrl) {
      window.open(pdfUrl, '_blank');
      return;
    }
    
    // Try branded PDF generation
    try {
      const { downloadBrandedInvoicePdf } = await import('@/services/brandedInvoicePdfService');
      toast.loading('Generating invoice PDF...', { id: 'invoice-pdf' });
      
      const invoiceId = billingInvoice?.id || booking?.invoice_id;
      if (!invoiceId) {
        toast.dismiss('invoice-pdf');
        toast.info('No invoice found for this booking');
        return;
      }
      
      const success = await downloadBrandedInvoicePdf({ source: 'booking', invoiceId });
      toast.dismiss('invoice-pdf');
      if (success) toast.success('Invoice PDF downloaded');
      else toast.error('Failed to generate invoice PDF');
    } catch (err) {
      toast.error('Failed to generate invoice PDF');
    }
  };

  if (bookingLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="h-64 bg-muted rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="text-center py-16 space-y-4">
        <p className="text-lg font-medium">Booking not found</p>
        <Button asChild variant="outline">
          <Link to="/app/bookings"><ArrowLeft className="h-4 w-4 mr-2" /> Back to Bookings</Link>
        </Button>
      </div>
    );
  }

  const resource = booking.workspace_resources as any;
  const status = statusConfig[booking.status] || statusConfig.pending;
  const categoryLabels: Record<string, string> = {
    meeting_room: 'Meeting Room',
    training_room: 'Training Room',
    private_office: 'Private Office',
    coworking: 'Coworking Space',
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Back + Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/app/bookings"><ArrowLeft className="h-4 w-4 mr-1" /> Back</Link>
        </Button>
      </div>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{resource?.name || 'Booking'}</h1>
          <p className="text-muted-foreground">
            {categoryLabels[resource?.service_category] || resource?.service_category}
            {booking.booking_reference && <span className="ml-2 font-mono">#{booking.booking_reference}</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={`${status.color} flex items-center gap-1 text-sm px-3 py-1`}>
            {status.icon}
            {booking.status}
          </Badge>
          {['pending', 'confirmed'].includes(booking.status) && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" disabled={cancelling}>
                  <Ban className="h-4 w-4 mr-1" />
                  Cancel
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will cancel your booking for {resource?.name}. If this booking was covered by your plan, credits will be restored.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep Booking</AlertDialogCancel>
                  <AlertDialogAction onClick={handleCancelBooking} disabled={cancelling}>
                    {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      {/* Booking Details Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Calendar className="h-4 w-4" />
            Booking Details
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Date</p>
            <p className="font-medium">{format(parseISO(booking.start_date), 'EEEE, MMMM d, yyyy')}</p>
          </div>
          {booking.start_time && (
            <div>
              <p className="text-sm text-muted-foreground">Time</p>
              <p className="font-medium">
                {booking.start_time.substring(0, 5)}
                {booking.end_time && ` – ${booking.end_time.substring(0, 5)}`}
              </p>
            </div>
          )}
          <div>
            <p className="text-sm text-muted-foreground">Duration</p>
            <p className="font-medium">{booking.duration_type} ({booking.duration_value || 1})</p>
          </div>
          {booking.guest_name && (
            <div>
              <p className="text-sm text-muted-foreground">Guest</p>
              <p className="font-medium flex items-center gap-1"><User className="h-3 w-3" /> {booking.guest_name}</p>
            </div>
          )}
          {booking.notes && (
            <div className="col-span-2">
              <p className="text-sm text-muted-foreground">Notes</p>
              <p className="text-sm">{booking.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CreditCard className="h-4 w-4" />
            Payment
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Expiry / Pay Now banner for pending bookings */}
          {(() => {
            const isPending = ['pending', 'pending_payment'].includes(booking.status);
            const isUnpaid = booking.payment_status !== 'paid';
            const isExpired = booking.status === 'expired';
            const bookingDateTimePassed = (() => {
              try {
                const bookingDate = parseISO(booking.start_date);
                const now = new Date();
                if (booking.start_time) {
                  const [h, m] = booking.start_time.split(':').map(Number);
                  bookingDate.setHours(h, m, 0, 0);
                }
                return bookingDate < now;
              } catch { return false; }
            })();

            if (isExpired) {
              return (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-muted border border-border">
                  <Clock className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">This booking has expired</p>
                    <p className="text-xs text-muted-foreground">Payment was not completed within the 10-minute window.</p>
                  </div>
                  <Button size="sm" asChild>
                    <Link to="/app/book">Book Again</Link>
                  </Button>
                </div>
              );
            }

            if (isPending && isUnpaid) {
              const createdAt = new Date(booking.created_at);
              const expiresAt = new Date(createdAt.getTime() + 10 * 60 * 1000);
              const now = new Date();
              const remainingMs = expiresAt.getTime() - now.getTime();
              const holdExpired = remainingMs <= 0;
              const remainingMin = Math.max(0, Math.ceil(remainingMs / 60000));

              if (holdExpired || bookingDateTimePassed) {
                return (
                  <div className="flex items-center gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                    <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                    <div className="flex-1">
                      <p className="font-medium text-sm">Payment window expired</p>
                      <p className="text-xs text-muted-foreground">
                        {bookingDateTimePassed
                          ? 'The booking date/time has passed.'
                          : 'The 10-minute payment window has closed. This slot will be released.'}
                      </p>
                    </div>
                    <Button size="sm" asChild>
                      <Link to="/app/book">Book Again</Link>
                    </Button>
                  </div>
                );
              }

              return (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
                  <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">Payment pending</p>
                    <p className="text-xs text-muted-foreground">
                      Complete payment within <strong>{remainingMin} minute{remainingMin !== 1 ? 's' : ''}</strong> to confirm your booking.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => {
                      // Navigate to the booking flow with resume parameter
                      window.location.href = `/app/book?resume=${booking.id}`;
                    }}
                  >
                    <CreditCard className="h-4 w-4 mr-1" />
                    Pay Now
                  </Button>
                </div>
              );
            }

            return null;
          })()}

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Amount</p>
              <p className="text-xl font-bold">
                {booking.covered_by_plan ? (
                  <span className="text-primary">Covered by Plan</span>
                ) : (
                  `₦${Number(booking.total_amount || 0).toLocaleString('en-NG')}`
                )}
              </p>
              {booking.discount_amount > 0 && (
                <p className="text-sm text-primary">Discount: -₦{Number(booking.discount_amount).toLocaleString('en-NG')}</p>
              )}
            </div>
            <Badge variant={booking.payment_status === 'paid' ? 'default' : 'destructive'}>
              {booking.payment_status}
            </Badge>
          </div>

          {/* Payment records */}
          {payments && payments.length > 0 && (
            <>
              <Separator />
              <div className="space-y-2">
                <p className="text-sm font-medium">Payment Records</p>
                {payments.map((p: any) => (
                  <div key={p.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg text-sm">
                    <div>
                      <p className="font-medium">{p.payment_method}</p>
                      {p.payment_reference && (
                        <p className="text-xs text-muted-foreground font-mono">{p.payment_reference}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-medium">₦{Number(p.amount).toLocaleString('en-NG')}</p>
                      {p.paid_at && (
                        <p className="text-xs text-muted-foreground">{format(parseISO(p.paid_at), 'MMM d, yyyy')}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Invoice Card */}
      {(invoice || booking.invoice_id) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4" />
              Invoice
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {invoice ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Invoice Number</p>
                    <p className="font-medium font-mono">{invoice.invoice_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge variant="outline">{invoice.status}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total</p>
                    <p className="font-medium">₦{Number(invoice.total_amount).toLocaleString('en-NG')}</p>
                  </div>
                  {invoice.tax_amount && (
                    <div>
                      <p className="text-sm text-muted-foreground">Tax (VAT 7.5%)</p>
                      <p className="font-medium">₦{Number(invoice.tax_amount).toLocaleString('en-NG')}</p>
                    </div>
                  )}
                </div>

                {/* Line items */}
                {invoice.invoice_items && (invoice.invoice_items as any[]).length > 0 && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Line Items</p>
                      {(invoice.invoice_items as any[]).map((item: any) => (
                        <div key={item.id} className="flex items-center justify-between text-sm py-1">
                          <span>{item.description || 'Service'} × {item.quantity}</span>
                          <span className="font-medium">₦{Number(item.total_amount).toLocaleString('en-NG')}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* Download */}
                <Separator />
                <Button variant="outline" onClick={handleDownloadInvoice} className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Download Invoice PDF
                </Button>
              </>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground">Invoice is being processed...</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* No invoice but paid */}
      {!invoice && !booking.invoice_id && booking.payment_status === 'paid' && (
        <Card>
          <CardContent className="py-6 text-center">
            <FileText className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">Invoice is being generated. It will appear here shortly.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BookingDetailPage;
