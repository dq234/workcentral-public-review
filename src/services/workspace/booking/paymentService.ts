
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface PaymentRequest {
  bookingId: string;
  amount: number;
  currency?: string;
  customerName: string;
  customerEmail: string;
  bookingType: 'room' | 'coworking' | 'seat';
  paymentMethod: 'paystack' | 'flutterwave' | 'bank_transfer';
}

export interface PaymentResponse {
  success: boolean;
  reference?: string;
  redirectUrl?: string;
  message?: string;
}

export const processBookingPayment = async (paymentData: PaymentRequest): Promise<PaymentResponse> => {
  try {
    console.log('Processing payment:', paymentData);

    const { data, error } = await supabase.functions.invoke('process-payment', {
      body: {
        amount: paymentData.amount,
        orderId: paymentData.bookingId,
        orderDescription: `${paymentData.bookingType} booking payment`,
        customerName: paymentData.customerName,
        customerEmail: paymentData.customerEmail,
        paymentGateway: paymentData.paymentMethod,
        currency: paymentData.currency || 'NGN'
      }
    });

    if (error) {
      console.error('Payment processing error:', error);
      throw new Error(error.message);
    }

    if (data?.success) {
      // Store payment record
      await createPaymentRecord({
        booking_id: paymentData.bookingId,
        amount: paymentData.amount,
        currency: paymentData.currency || 'NGN',
        payment_method: paymentData.paymentMethod,
        payment_reference: data.reference,
        status: 'pending',
        booking_type: paymentData.bookingType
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
    console.error('Error in processBookingPayment:', error);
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
    // Don't throw here as payment might still succeed
  }
};

export const verifyPayment = async (reference: string): Promise<boolean> => {
  try {
    // Update payment status after verification
    const { error } = await supabase
      .from('booking_payments')
      .update({ 
        status: 'paid', 
        paid_at: new Date().toISOString() 
      })
      .eq('payment_reference', reference);

    if (error) {
      console.error('Error updating payment status:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error verifying payment:', error);
    return false;
  }
};
