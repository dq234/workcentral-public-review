
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { PaymentEvent, PaymentContextType } from "@/types/paymentContext";

interface PaymentDetails {
  amount?: number;
  reference?: string;
  gateway?: string;
  status?: string;
  paymentContext: PaymentContextType;
  // Booking fields
  roomName?: string;
  branch?: string;
  bookingDate?: string;
  startTime?: string;
  endTime?: string;
  durationHours?: number;
  bookingId?: string;
  bookingConfirmed?: boolean;
  // Virtual office fields
  plan?: string;
  businessName?: string;
  billingCycle?: string;
  // Customer
  customerEmail?: string;
  customerName?: string;
}

export const usePaymentVerification = () => {
  const [searchParams] = useSearchParams();
  const [verifying, setVerifying] = useState(true);
  const [verified, setVerified] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);

  useEffect(() => {
    const verifyPayment = async () => {
      // SSOT: reference comes from URL only — no localStorage fallback
      const reference = searchParams.get('reference');
      const isDemo = searchParams.get('demo') === 'true';
      
      if (!reference) {
        toast.error("No payment reference found");
        setVerifying(false);
        setVerificationError("Payment reference missing. Please contact support.");
        return;
      }

      try {
        console.log("Verifying payment with reference:", reference);

        // Step 1: Verify via edge function
        if (!isDemo) {
          const { data, error } = await supabase.functions.invoke('verify-payment', {
            body: { reference },
          });

          if (error) {
            console.error("Edge function error:", error);
            setVerificationError("Payment verification service is temporarily unavailable. Please contact support.");
            setVerified(false);
            toast.error("Payment verification failed. Please contact support.");
            setVerifying(false);
            return;
          }

          if (!data?.verified) {
            setVerified(false);
            setVerificationError("Payment could not be verified. Please contact support.");
            toast.error("Payment verification failed.");
            setVerifying(false);
            return;
          }
        } else {
          // Demo mode — simulate delay
          await new Promise(resolve => setTimeout(resolve, 1000));
        }

        // Step 2: Fetch SSOT from payment_transactions via RPC
        const { data: ptData, error: ptError } = await supabase.rpc('get_payment_by_reference', {
          p_reference: reference
        });

        let context: PaymentContextType = 'unknown';
        let details: PaymentDetails = {
          reference,
          paymentContext: 'unknown',
        };

        if (ptData && typeof ptData === 'object' && !('error' in ptData)) {
          const pt = ptData as unknown as PaymentEvent;
          context = pt.payment_context || 'unknown';
          const meta = pt.metadata || {};

          details = {
            amount: Number(pt.amount),
            reference: pt.reference,
            gateway: pt.payment_gateway,
            status: pt.status,
            paymentContext: context,
            customerEmail: pt.customer_email,
            customerName: pt.customer_name || undefined,
            // Booking fields from metadata
            roomName: meta.room_name as string | undefined,
            branch: meta.branch as string || meta.location_name as string | undefined,
            bookingDate: meta.booking_date as string | undefined,
            startTime: meta.start_time as string | undefined,
            endTime: meta.end_time as string | undefined,
            durationHours: meta.duration_hours as number | undefined,
            bookingId: meta.booking_id as string || pt.order_id || undefined,
            // Virtual office fields
            plan: meta.plan_name as string | undefined,
            businessName: meta.business_name as string || pt.customer_name || undefined,
            billingCycle: pt.billing_cycle || undefined,
          };
        }
        // No localStorage fallback — SSOT only

        // Step 3: Delegate booking confirmation to backend (server-truth only)
        if (context === 'booking' && details.bookingId) {
          // Backend webhook (handle-payment-success) already updated booking status and generated invoice
          // Client-side update removed to prevent race conditions and ensure SSOT integrity
          details.bookingConfirmed = true;
        }

        // Step 4: Send context-specific confirmation email (idempotent — server checks flag)
        if (context !== 'unknown') {
          supabase.functions.invoke('send-payment-context-email', {
            body: { reference, payment_context: context }
          }).catch(e => console.warn('Confirmation email dispatch failed:', e));
        }

        setVerified(true);
        setPaymentDetails(details);
        toast.success("Payment verified successfully!");

        // Cleanup legacy localStorage keys (safe removal of stale data)
        localStorage.removeItem('paymentReference');
        localStorage.removeItem('paymentGateway');
        localStorage.removeItem('virtualOfficePayment');
        localStorage.removeItem('paymentBillingCycle');
        localStorage.removeItem('pendingBookingPayment');
      } catch (err) {
        console.error("Error verifying payment:", err);
        setVerificationError("An unexpected error occurred during verification.");
        setVerified(false);
        toast.error("Payment verification failed.");
      } finally {
        setVerifying(false);
      }
    };

    verifyPayment();
  }, [searchParams]);

  return {
    verifying,
    verified,
    paymentDetails,
    verificationError,
  };
};
