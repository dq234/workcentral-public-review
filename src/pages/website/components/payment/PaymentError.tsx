
import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface PaymentErrorProps {
  message: string | null;
}

const PaymentError: React.FC<PaymentErrorProps> = ({ message }) => {
  if (!message) return null;
  
  const getErrorMessage = (errorText: string) => {
    if (errorText.includes("API key")) {
      return "There's an issue with our payment gateway configuration. Please try again later or choose an alternative payment method.";
    } else if (errorText.includes("PAYMENT_GATEWAY_ERROR")) {
      return "We're experiencing difficulties connecting to our payment provider. Please try again later.";
    } else {
      return errorText;
    }
  };
  
  return (
    <Alert variant="destructive">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Payment Error</AlertTitle>
      <AlertDescription>
        {getErrorMessage(message)}
      </AlertDescription>
    </Alert>
  );
};

export default PaymentError;
