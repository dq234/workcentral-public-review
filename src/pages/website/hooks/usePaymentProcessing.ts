
import { useState } from 'react';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface UsePaymentProcessingProps {
  amount: number;
  orderId: string;
  orderDescription: string;
  customerName: string;
  customerEmail: string;
  billingCycle?: string;
  paymentContext?: string;
  paymentMetadata?: Record<string, unknown>;
  onComplete: (paymentMethod: string) => void;
}

export const usePaymentProcessing = ({
  amount,
  orderId,
  orderDescription,
  customerName,
  customerEmail,
  billingCycle = "monthly",
  paymentContext = "unknown",
  paymentMetadata = {},
  onComplete
}: UsePaymentProcessingProps) => {
  const [paymentMethod, setPaymentMethod] = useState<string>('card');
  const [selectedGateway, setSelectedGateway] = useState<string>('paystack');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Format price with commas
  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const validatePaymentData = () => {
    if (!amount || amount <= 0) {
      return "Invalid payment amount";
    }
    
    if (!orderId) {
      return "Missing order ID";
    }
    
    if (!customerEmail) {
      return "Customer email is required for payment processing";
    }
    
    return null;
  };

  const processOnlinePayment = async () => {
    setLoading(true);
    setError(null);
    
    // Validate required fields
    const validationError = validatePaymentData();
    if (validationError) {
      setError(validationError);
      toast.error(validationError);
      setLoading(false);
      return;
    }
    
    try {
      // Get the auth session
      const { data: { session } } = await supabase.auth.getSession();
      
      // Store the billing cycle before initiating payment
      localStorage.setItem('paymentBillingCycle', billingCycle);

      // Store payment details for verification page
      localStorage.setItem('virtualOfficePayment', JSON.stringify({
        amount,
        plan: orderDescription,
        businessName: customerName,
        paymentMethod: 'card',
        gateway: selectedGateway
      }));
      
      console.log("Sending payment request with data:", {
        amount,
        orderId,
        orderDescription,
        customerName,
        customerEmail,
        paymentGateway: selectedGateway,
        currency: 'NGN',
        billingCycle
      });
      
      // Call our payment processing edge function
      const { data, error } = await supabase.functions.invoke('process-payment', {
        body: {
          amount,
          orderId,
          orderDescription,
          customerName,
          customerEmail,
          paymentGateway: selectedGateway,
          currency: 'NGN',
          billingCycle,
          paymentContext,
          paymentMetadata
        },
        headers: session ? {
          Authorization: `Bearer ${session.access_token}`
        } : undefined
      });

      if (error) {
        console.error("Edge function error:", error);
        setError("Payment service is currently unavailable. Please try another payment method or contact support.");
        toast.error("Payment service error: " + error.message);
        setLoading(false);
        return;
      }

      if (!data || !data.success) {
        const errorMessage = data?.details || data?.error || 'Payment initialization failed';
        setError(errorMessage);
        toast.error(errorMessage);
        setLoading(false);
        return;
      }

      // Store the reference in local storage for verification after redirect
      localStorage.setItem('paymentReference', data.reference);
      localStorage.setItem('paymentGateway', selectedGateway);
      
      // Show success message
      toast.success(`${selectedGateway} payment initiated successfully!`);
      
      console.log(`Redirect URL: ${data.redirectUrl}`);
      
      // Redirect to the payment gateway
      window.location.href = data.redirectUrl;
      
    } catch (err: any) {
      console.error('Payment processing error:', err);
      setError("Payment processing failed. Please try a different payment method or contact support.");
      toast.error("Payment processing failed: " + (err.message || "Unknown error"));
      setLoading(false);
    }
  };

  const processBankTransfer = async () => {
    // Initiate bank transfer flow via backend
    setLoading(true);
    
    try {
      // Create payment transaction record with bank_transfer type
      const { data, error } = await supabase.functions.invoke('process-payment', {
        body: {
          amount,
          orderId,
          orderDescription,
          customerName,
          customerEmail,
          paymentGateway: 'bank_transfer',
          currency: 'NGN',
          billingCycle,
          paymentContext,
          paymentMetadata
        }
      });

      if (error || !data?.success) {
        throw new Error(data?.message || 'Bank transfer initiation failed');
      }

      // Store reference and billing cycle
      localStorage.setItem('paymentReference', data.reference);
      localStorage.setItem('paymentBillingCycle', billingCycle);
      localStorage.setItem('virtualOfficePayment', JSON.stringify({
        amount,
        plan: orderDescription,
        businessName: customerName,
        paymentMethod: 'bank_transfer'
      }));

      // Backend will send bank details via email
      toast.success("Bank transfer instructions sent to your email!");
      
      setLoading(false);
      onComplete('bank_transfer');
      
    } catch (err: any) {
      console.error('Bank transfer error:', err);
      toast.error("Failed to initiate bank transfer: " + (err.message || "Unknown error"));
      setLoading(false);
    }
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (loading) return;
    
    if (paymentMethod === 'card') {
      processOnlinePayment();
    } else if (paymentMethod === 'bank_transfer') {
      processBankTransfer();
    }
  };

  return {
    paymentMethod,
    setPaymentMethod,
    selectedGateway,
    setSelectedGateway,
    loading,
    error,
    formatPrice,
    handlePaymentSubmit
  };
};
