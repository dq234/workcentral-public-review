
import { supabase } from '@/integrations/supabase/client';

export interface PaymentRequest {
  amount: number;
  currency: string;
  email: string;
  bookingId: string;
  bookingReference: string;
  customerName: string;
  metadata?: Record<string, any>;
}

export interface PaymentResponse {
  success: boolean;
  reference?: string;
  redirectUrl?: string;
  error?: string;
}

export class PaymentService {
  static async initializePaystackPayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      console.log('Initializing Paystack payment via edge function:', request.bookingReference);
      
      const { data, error } = await supabase.functions.invoke('process-payment', {
        body: {
          amount: request.amount,
          orderId: request.bookingId,
          orderDescription: `Booking payment for ${request.bookingReference}`,
          customerName: request.customerName,
          customerEmail: request.email,
          paymentGateway: 'paystack',
          currency: request.currency,
          metadata: {
            booking_reference: request.bookingReference,
            ...request.metadata
          }
        }
      });

      if (error) {
        console.error('Paystack payment initialization error:', error);
        return {
          success: false,
          error: error.message || 'Payment service unavailable'
        };
      }

      if (data?.success) {
        return {
          success: true,
          reference: data.reference,
          redirectUrl: data.redirectUrl
        };
      } else {
        return {
          success: false,
          error: data?.error || 'Failed to initialize payment'
        };
      }
    } catch (error) {
      console.error('Paystack payment initialization error:', error);
      return {
        success: false,
        error: 'Payment service unavailable'
      };
    }
  }

  static async initializeFlutterwavePayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      console.log('Initializing Flutterwave payment via edge function:', request.bookingReference);
      
      const { data, error } = await supabase.functions.invoke('process-payment', {
        body: {
          amount: request.amount,
          orderId: request.bookingId,
          orderDescription: `Booking payment for ${request.bookingReference}`,
          customerName: request.customerName,
          customerEmail: request.email,
          paymentGateway: 'flutterwave',
          currency: request.currency,
          metadata: {
            booking_reference: request.bookingReference,
            ...request.metadata
          }
        }
      });

      if (error) {
        console.error('Flutterwave payment initialization error:', error);
        return {
          success: false,
          error: error.message || 'Payment service unavailable'
        };
      }

      if (data?.success) {
        return {
          success: true,
          reference: data.reference,
          redirectUrl: data.redirectUrl
        };
      } else {
        return {
          success: false,
          error: data?.error || 'Failed to initialize payment'
        };
      }
    } catch (error) {
      console.error('Flutterwave payment initialization error:', error);
      return {
        success: false,
        error: 'Payment service unavailable'
      };
    }
  }

  static async verifyPaystackPayment(reference: string): Promise<any> {
    try {
      console.log('Verifying Paystack payment via edge function:', reference);
      
      const { data, error } = await supabase.functions.invoke('verify-payment', {
        body: {
          reference,
          gateway: 'paystack'
        }
      });

      if (error) {
        console.error('Paystack verification error:', error);
        throw new Error(error.message || 'Payment verification failed');
      }

      return data;
    } catch (error) {
      console.error('Paystack verification error:', error);
      throw error;
    }
  }

  static async verifyFlutterwavePayment(reference: string): Promise<any> {
    try {
      console.log('Verifying Flutterwave payment via edge function:', reference);
      
      const { data, error } = await supabase.functions.invoke('verify-payment', {
        body: {
          reference,
          gateway: 'flutterwave'
        }
      });

      if (error) {
        console.error('Flutterwave verification error:', error);
        throw new Error(error.message || 'Payment verification failed');
      }

      return data;
    } catch (error) {
      console.error('Flutterwave verification error:', error);
      throw error;
    }
  }

  static async recordPayment(
    bookingId: string,
    paymentReference: string,
    amount: number,
    paymentMethod: string,
    status: 'paid' | 'failed'
  ): Promise<void> {
    try {
      console.log('Recording payment:', { bookingId, paymentReference, status });
      
      const { error } = await supabase
        .from('booking_payments')
        .insert({
          booking_id: bookingId,
          booking_type: 'unified',
          payment_reference: paymentReference,
          amount,
          payment_method: paymentMethod,
          status,
          paid_at: status === 'paid' ? new Date().toISOString() : null
        });

      if (error) {
        console.error('Error recording payment:', error);
        throw error;
      }
      
      console.log('Payment recorded successfully');
    } catch (error) {
      console.error('Payment recording error:', error);
      throw error;
    }
  }

  static async verifyPayment(reference: string, gateway?: string): Promise<any> {
    try {
      console.log('Verifying payment via edge function:', { reference, gateway });
      
      const { data, error } = await supabase.functions.invoke('verify-payment', {
        body: {
          reference,
          gateway
        }
      });

      if (error) {
        console.error('Payment verification error:', error);
        throw new Error(error.message || 'Payment verification failed');
      }

      return data;
    } catch (error) {
      console.error('Payment verification error:', error);
      throw error;
    }
  }
}
