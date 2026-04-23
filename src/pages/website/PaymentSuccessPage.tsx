
import React from "react";
import { Card } from "@/components/ui/card";
import PaymentVerificationStatus from "./components/payment-success/PaymentVerificationStatus";
import { usePaymentVerification } from "./hooks/usePaymentVerification";

const PaymentSuccessPage: React.FC = () => {
  const {
    verifying,
    verified,
    paymentDetails,
    verificationError,
  } = usePaymentVerification();

  return (
    <div className="container max-w-4xl mx-auto py-16 px-4">
      <Card className="p-8 shadow-lg">
        <PaymentVerificationStatus
          verifying={verifying}
          verified={verified}
          verificationError={verificationError}
          paymentDetails={paymentDetails}
        />
      </Card>
    </div>
  );
};

export default PaymentSuccessPage;
