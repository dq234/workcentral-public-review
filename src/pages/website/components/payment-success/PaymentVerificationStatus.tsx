
import React from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DownloadableReceipt from "./DownloadableReceipt";
import PaymentStatusTimeline from "./PaymentStatusTimeline";
import { formatNgn } from "@/utils/money";
import { useAuth } from "@/hooks/useAuth";

interface PaymentDetailsType {
  amount?: number;
  reference?: string;
  gateway?: string;
  status?: string;
  paymentContext: string;
  // Booking
  roomName?: string;
  branch?: string;
  bookingDate?: string;
  startTime?: string;
  endTime?: string;
  durationHours?: number;
  bookingId?: string;
  bookingConfirmed?: boolean;
  // Virtual office
  plan?: string;
  businessName?: string;
  billingCycle?: string;
  // Customer
  customerEmail?: string;
  customerName?: string;
}

interface PaymentVerificationStatusProps {
  verifying: boolean;
  verified: boolean;
  verificationError: string | null;
  paymentDetails: PaymentDetailsType | null;
}

const PaymentVerificationStatus: React.FC<PaymentVerificationStatusProps> = ({
  verifying,
  verified,
  verificationError,
  paymentDetails,
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const context = paymentDetails?.paymentContext || 'unknown';

  const handleGoToDashboard = () => {
    if (user) {
      navigate("/app/customer-dashboard");
    } else {
      // Redirect to continue flow with reference for OTP login
      const ref = paymentDetails?.reference || '';
      navigate(`/continue?reference=${ref}`);
    }
  };

  if (verifying) {
    return (
      <div className="text-center py-8">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
        <h2 className="text-2xl font-bold mb-2">Verifying Payment</h2>
        <p className="text-muted-foreground">Please wait while we verify your payment...</p>
        <PaymentStatusTimeline status="verifying" context={context} />
      </div>
    );
  }

  if (verified && paymentDetails) {
    const isBooking = context === 'booking';
    const isVirtualOffice = context === 'virtual_office';
    const isUnknown = context === 'unknown';

    return (
      <div className="text-center py-8">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h1 className="text-3xl font-bold mb-4">Payment Successful!</h1>
        <p className="text-muted-foreground mb-4">
          {isBooking
            ? "Thank you for your payment. Your booking has been confirmed!"
            : isVirtualOffice
            ? "Thank you for your payment. Your virtual office subscription has been activated."
            : "We received your payment. Details below."}
        </p>

        <PaymentStatusTimeline status="verified" context={context} />

        {/* Booking Details */}
        {isBooking && (
          <div className="bg-muted/50 p-4 rounded-lg mb-8 max-w-md mx-auto text-left">
            <h3 className="font-medium text-lg mb-2">Booking Details</h3>
            <div className="grid gap-2">
              {paymentDetails.roomName && (
                <div className="flex justify-between py-1 border-b">
                  <span>Room:</span>
                  <span className="font-medium">{paymentDetails.roomName}</span>
                </div>
              )}
              {paymentDetails.branch && (
                <div className="flex justify-between py-1 border-b">
                  <span>Branch:</span>
                  <span className="font-medium">{paymentDetails.branch}</span>
                </div>
              )}
              {paymentDetails.bookingDate && (
                <div className="flex justify-between py-1 border-b">
                  <span>Date:</span>
                  <span className="font-medium">{paymentDetails.bookingDate}</span>
                </div>
              )}
              {paymentDetails.startTime && paymentDetails.endTime && (
                <div className="flex justify-between py-1 border-b">
                  <span>Time:</span>
                  <span className="font-medium">{paymentDetails.startTime} – {paymentDetails.endTime}</span>
                </div>
              )}
              {paymentDetails.durationHours != null && (
                <div className="flex justify-between py-1 border-b">
                  <span>Duration:</span>
                  <span className="font-medium">{paymentDetails.durationHours} hour{paymentDetails.durationHours !== 1 ? 's' : ''}</span>
                </div>
              )}
              <div className="flex justify-between py-1 border-b">
                <span>Amount Paid:</span>
                <span className="font-medium">{formatNgn(paymentDetails.amount)}</span>
              </div>
              <div className="flex justify-between py-1 border-b">
                <span>Reference:</span>
                <span className="font-medium text-sm truncate max-w-32">{paymentDetails.reference}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Status:</span>
                <span className="font-medium text-green-600">Confirmed</span>
              </div>
            </div>
          </div>
        )}

        {/* Virtual Office Subscription Details */}
        {isVirtualOffice && (
          <div className="bg-muted/50 p-4 rounded-lg mb-8 max-w-md mx-auto text-left">
            <h3 className="font-medium text-lg mb-2">Subscription Details</h3>
            <div className="grid gap-2">
              <div className="flex justify-between py-1 border-b">
                <span>Plan:</span>
                <span className="font-medium capitalize">{paymentDetails.plan || "Standard"} Plan</span>
              </div>
              <div className="flex justify-between py-1 border-b">
                <span>Billing Cycle:</span>
                <span className="font-medium capitalize">{paymentDetails.billingCycle || "Monthly"}</span>
              </div>
              {paymentDetails.businessName && (
                <div className="flex justify-between py-1 border-b">
                  <span>Business Name:</span>
                  <span className="font-medium">{paymentDetails.businessName}</span>
                </div>
              )}
              <div className="flex justify-between py-1 border-b">
                <span>Amount:</span>
                <span className="font-medium">{formatNgn(paymentDetails.amount)}</span>
              </div>
              <div className="flex justify-between py-1 border-b">
                <span>Payment Method:</span>
                <span className="font-medium capitalize">{paymentDetails.gateway || "Online"}</span>
              </div>
              <div className="flex justify-between py-1 border-b">
                <span>Reference:</span>
                <span className="font-medium text-sm truncate max-w-32">{paymentDetails.reference}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Status:</span>
                <span className="font-medium text-green-600">Active</span>
              </div>
            </div>
          </div>
        )}

        {/* Unknown context fallback */}
        {isUnknown && (
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg mb-8 max-w-md mx-auto text-left">
            <div className="flex items-center gap-2 text-amber-600 mb-2">
              <AlertTriangle className="h-5 w-5" />
              <p className="font-medium">Payment Received</p>
            </div>
            <p className="text-sm text-amber-700 mb-2">
              We received your payment (Ref: {paymentDetails.reference}). Our team will confirm the details shortly.
            </p>
            {paymentDetails.amount && (
              <p className="text-sm font-medium">Amount: {formatNgn(paymentDetails.amount)}</p>
            )}
          </div>
        )}

        <DownloadableReceipt paymentDetails={paymentDetails} />

        {verificationError && (
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg mb-8 max-w-md mx-auto text-left">
            <div className="flex items-center gap-2 text-amber-600 mb-2">
              <AlertTriangle className="h-5 w-5" />
              <p className="font-medium">Notice</p>
            </div>
            <p className="text-sm text-amber-700">{verificationError}</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
          <Button onClick={handleGoToDashboard} className="flex-1 max-w-60">
            Go to Dashboard
          </Button>
          <Button
            onClick={() => navigate(isBooking ? "/book" : "/services")}
            variant="outline"
            className="flex-1 max-w-60"
          >
            {isBooking ? "Make Another Booking" : "Explore More Services"}
          </Button>
        </div>
      </div>
    );
  }

  // Failed state
  return (
    <div className="text-center py-8">
      <AlertTriangle className="h-16 w-16 text-amber-500 mx-auto mb-4" />
      <h2 className="text-2xl font-bold mb-4">Payment Verification Issue</h2>
      <p className="text-muted-foreground mb-4">
        {verificationError || "We couldn't verify your payment at this time. Please contact support."}
      </p>
      <PaymentStatusTimeline status="failed" context="unknown" />
      <div className="flex flex-col sm:flex-row gap-4 justify-center mt-4">
        <Button onClick={() => navigate("/contact")} variant="default">Contact Support</Button>
        <Button onClick={() => navigate("/")} variant="outline">Return to Home</Button>
      </div>
    </div>
  );
};

export default PaymentVerificationStatus;
