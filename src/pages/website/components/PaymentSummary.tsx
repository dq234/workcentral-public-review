
import React from 'react';
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ChevronsRight } from 'lucide-react';
import { usePaymentProcessing } from '../hooks/usePaymentProcessing';
import PaymentMethodSelection from './payment/PaymentMethodSelection';
import PaymentGatewaySelection from './payment/PaymentGatewaySelection';
import BankTransferDetails from './payment/BankTransferDetails';
import PaymentError from './payment/PaymentError';

export interface PaymentSummaryProps {
  amount: number;
  onComplete: (paymentMethod: string) => void;
  orderId: string;
  orderDescription: string;
  customerName: string;
  customerEmail: string;
  isProcessing?: boolean;
  billingCycle?: string;
  onAmountChange?: (amount: number) => void; 
  selectedServices?: Array<{ name: string; price: number }>;
}

const PaymentSummary: React.FC<PaymentSummaryProps> = ({ 
  amount, 
  onComplete, 
  orderId,
  orderDescription,
  customerName,
  customerEmail,
  isProcessing = false,
  billingCycle = "monthly",
  onAmountChange,
  selectedServices = []
}) => {
  const {
    paymentMethod,
    setPaymentMethod,
    selectedGateway,
    setSelectedGateway,
    loading,
    error,
    formatPrice,
    handlePaymentSubmit
  } = usePaymentProcessing({
    amount,
    orderId,
    orderDescription,
    customerName,
    customerEmail: customerEmail || 'customer@example.com', // Provide a default email if empty
    billingCycle,
    onComplete
  });

  // Call onAmountChange when component mounts if it exists
  React.useEffect(() => {
    if (onAmountChange) {
      onAmountChange(amount);
    }
  }, [amount, onAmountChange]);

  return (
    <div className="space-y-6">
      <PaymentError message={error} />
      
      <div className="bg-gray-50 p-4 rounded-lg mb-4">
        <h3 className="font-medium text-lg mb-2">Payment Summary</h3>
        <div className="flex justify-between py-2 border-b">
          <span>Service:</span>
          <span className="font-medium">{orderDescription}</span>
        </div>
        
        {selectedServices && selectedServices.length > 0 ? (
          <div className="py-2 border-b">
            <p className="font-medium mb-2">Selected Services:</p>
            <ul className="space-y-1">
              {selectedServices.map((service, index) => (
                <li key={index} className="flex justify-between text-sm">
                  <span>{service.name}</span>
                  <span>{formatPrice(service.price)}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        
        <div className="flex justify-between py-2 border-b">
          <span>Billing Cycle:</span>
          <span className="font-medium capitalize">{billingCycle}</span>
        </div>
        <div className="flex justify-between py-2 font-medium">
          <span>Total Amount:</span>
          <span>{formatPrice(amount)}</span>
        </div>
      </div>
      
      <PaymentMethodSelection 
        paymentMethod={paymentMethod} 
        onValueChange={setPaymentMethod} 
        disabled={isProcessing || loading} 
      />
      
      {paymentMethod === 'card' && (
        <PaymentGatewaySelection 
          selectedGateway={selectedGateway} 
          onGatewayChange={setSelectedGateway} 
          disabled={isProcessing || loading} 
        />
      )}
      
      {paymentMethod === 'bank_transfer' && (
        <BankTransferDetails orderId={orderId} />
      )}
      
      <Separator />
      
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-muted-foreground">Amount to pay:</p>
          <p className="text-2xl font-bold">{formatPrice(amount)}</p>
        </div>
        
        <Button 
          onClick={handlePaymentSubmit} 
          disabled={isProcessing || loading}
          className="gap-2"
        >
          {loading ? (
            <span className="flex items-center">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing...
            </span>
          ) : (
            <>
              Complete Payment <ChevronsRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>

      {paymentMethod === 'card' && (
        <p className="text-xs text-center text-muted-foreground pt-4">
          Your payment information is secure. We use SSL encryption to protect your data.
        </p>
      )}
    </div>
  );
};

export default PaymentSummary;
