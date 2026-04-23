import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface PaymentSuccessHandlerProps {
  onPaymentSuccess: (bookingId: string) => void;
}

export const PaymentSuccessHandler: React.FC<PaymentSuccessHandlerProps> = ({
  onPaymentSuccess
}) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const handlePaymentSuccess = async () => {
      const reference = searchParams.get('reference');
      const bookingId = searchParams.get('booking_id');

      if (reference && bookingId) {
        try {
          // Verify payment via backend edge function
          const { data, error } = await supabase.functions.invoke('handle-payment-success', {
            body: { bookingId, paymentReference: reference }
          });

          if (error || !data?.success) {
            throw new Error(data?.error || 'Payment verification failed');
          }
          
          toast.success('Payment verified! Your booking is confirmed.');
          onPaymentSuccess(bookingId);

          // Clean up URL
          navigate('/booking/confirmation', { replace: true });
        } catch (error) {
          console.error('Error verifying payment:', error);
          toast.error('Payment verification failed. Please contact support with reference: ' + reference);
        }
      }
    };

    handlePaymentSuccess();
  }, [searchParams, navigate, onPaymentSuccess]);

  return (
    <div className="text-center py-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
      <p className="mt-4 text-muted-foreground">Processing payment confirmation...</p>
    </div>
  );
};
