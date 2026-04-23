
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface PaymentGatewayRequest {
  bookingId: string;
  amount: number;
  currency?: string;
  customerName: string;
  customerEmail: string;
  gateway: 'paystack' | 'flutterwave' | 'stripe';
  description: string;
}

export interface PaymentGatewayResponse {
  success: boolean;
  reference?: string;
  redirectUrl?: string;
  message?: string;
}

export const processPayment = async (paymentData: PaymentGatewayRequest): Promise<PaymentGatewayResponse> => {
  try {
    console.log('Processing payment with gateway:', paymentData.gateway);

    const { data, error } = await supabase.functions.invoke('process-payment', {
      body: {
        amount: paymentData.amount,
        orderId: paymentData.bookingId,
        orderDescription: paymentData.description,
        customerName: paymentData.customerName,
        customerEmail: paymentData.customerEmail,
        paymentGateway: paymentData.gateway,
        currency: paymentData.currency || 'NGN'
      }
    });

    if (error) {
      console.error('Payment processing error:', error);
      throw new Error(error.message);
    }

    if (data?.success) {
      // Store payment record in booking payments table
      await createPaymentRecord({
        booking_id: paymentData.bookingId,
        amount: paymentData.amount,
        currency: paymentData.currency || 'NGN',
        payment_method: paymentData.gateway,
        payment_reference: data.reference,
        status: 'pending',
        booking_type: 'unified'
      });

      return {
        success: true,
        reference: data.reference,
        redirectUrl: data.redirectUrl,
        message: 'Payment initiated successfully'
      };
    } else {
      throw new Error(data?.message || 'Payment initiation failed');
    }
  } catch (error: any) {
    console.error('Error in processPayment:', error);
    return {
      success: false,
      message: error.message || 'Payment processing failed'
    };
  }
};

const createPaymentRecord = async (paymentData: {
  booking_id: string;
  amount: number;
  currency: string;
  payment_method: string;
  payment_reference: string;
  status: string;
  booking_type: string;
}) => {
  try {
    const { error } = await supabase
      .from('booking_payments')
      .insert(paymentData);

    if (error) {
      console.error('Error creating payment record:', error);
      throw error;
    }
  } catch (error) {
    console.error('Failed to create payment record:', error);
  }
};

export const verifyPayment = async (reference: string, gateway: string): Promise<boolean> => {
  try {
    const { data, error } = await supabase.functions.invoke('verify-payment', {
      body: { reference, gateway }
    });

    if (error) {
      console.error('Payment verification error:', error);
      return false;
    }

    if (data?.verified) {
      // Update payment status
      const { error: updateError } = await supabase
        .from('booking_payments')
        .update({ 
          status: 'paid', 
          paid_at: new Date().toISOString() 
        })
        .eq('payment_reference', reference);

      if (updateError) {
        console.error('Error updating payment status:', updateError);
        return false;
      }

      return true;
    }

    return false;
  } catch (error) {
    console.error('Error verifying payment:', error);
    return false;
  }
};
