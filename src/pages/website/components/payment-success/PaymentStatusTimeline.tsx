
import React from "react";
import { Clock, Loader2, CheckCircle, AlertTriangle, BadgeCheck } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface PaymentStatusTimelineProps {
  status: "verifying" | "verified" | "failed";
  context?: string;
}

const PaymentStatusTimeline: React.FC<PaymentStatusTimelineProps> = ({ status, context }) => {
  const getProgressPercentage = (): number => {
    switch (status) {
      case "verifying": return 50;
      case "verified": return 100;
      case "failed": return 33;
      default: return 0;
    }
  };

  const isBooking = context === 'booking';
  const step3Label = isBooking ? "Booking" : "Subscription";
  const step3Detail = status === "verified" 
    ? (isBooking ? "Confirmed" : "Activated") 
    : "Pending";

  return (
    <div className="mb-8 mt-2">
      <Progress value={getProgressPercentage()} className="h-2 mb-6" />
      
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="flex flex-col items-center">
          <div className="rounded-full bg-primary/10 p-2 mb-2">
            <Clock className="h-5 w-5 text-primary" />
          </div>
          <p className="text-sm font-medium">Payment Initiated</p>
          <p className="text-xs text-muted-foreground">Request sent</p>
        </div>

        <div className="flex flex-col items-center">
          <div className={`rounded-full ${status === "verifying" ? "bg-amber-100" : status === "verified" ? "bg-primary/10" : "bg-destructive/10"} p-2 mb-2`}>
            {status === "verifying" ? (
              <Loader2 className="h-5 w-5 text-amber-500 animate-spin" />
            ) : status === "verified" ? (
              <CheckCircle className="h-5 w-5 text-primary" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-destructive" />
            )}
          </div>
          <p className="text-sm font-medium">Verification</p>
          <p className="text-xs text-muted-foreground">
            {status === "verifying" ? "In progress..." : status === "verified" ? "Approved" : "Failed"}
          </p>
        </div>

        <div className="flex flex-col items-center">
          <div className={`rounded-full ${status === "verified" ? "bg-green-100" : "bg-muted"} p-2 mb-2`}>
            {status === "verified" ? (
              <BadgeCheck className="h-5 w-5 text-green-600" />
            ) : (
              <BadgeCheck className="h-5 w-5 text-muted-foreground" />
            )}
          </div>
          <p className="text-sm font-medium">{step3Label}</p>
          <p className="text-xs text-muted-foreground">{step3Detail}</p>
        </div>
      </div>
    </div>
  );
};

export default PaymentStatusTimeline;
