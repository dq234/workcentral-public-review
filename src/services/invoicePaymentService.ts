import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface InvoicePaymentRequest {
  invoiceId: string;
  amount: number;
  currency?: string;
  customerName: string;
  customerEmail: string;
  paymentMethod: 'paystack' | 'flutterwave' | 'stripe';
  invoiceNumber: string;
}

export interface InvoicePaymentResponse {
  success: boolean;
  reference?: string;
  redirectUrl?: string;
  message?: string;
}

export const invoicePaymentService = {
  async processInvoicePayment(paymentData: InvoicePaymentRequest): Promise<InvoicePaymentResponse> {
    try {
      const { data, error } = await supabase.functions.invoke('process-payment', {
        body: {
          amount: paymentData.amount,
          orderId: paymentData.invoiceId,
          orderDescription: `Invoice ${paymentData.invoiceNumber} payment`,
          customerName: paymentData.customerName,
          customerEmail: paymentData.customerEmail,
          paymentGateway: paymentData.paymentMethod,
          currency: paymentData.currency || 'USD'
        }
      });

      if (error) {
        console.error('Invoice payment processing error:', error);
        throw new Error(error.message);
      }

      if (data?.success) {
        // Store payment record linked to invoice
        await this.createInvoicePaymentRecord({
          invoice_id: paymentData.invoiceId,
          amount: paymentData.amount,
          currency: paymentData.currency || 'USD',
          payment_method: paymentData.paymentMethod,
          payment_reference: data.reference,
          status: 'pending'
        });

        return {
          success: true,
          reference: data.reference,
          redirectUrl: data.redirectUrl,
          message: 'Invoice payment initiated successfully'
        };
      } else {
        throw new Error(data?.message || 'Invoice payment initiation failed');
      }
    } catch (error: any) {
      console.error('Error in processInvoicePayment:', error);
      return {
        success: false,
        message: error.message || 'Invoice payment processing failed'
      };
    }
  },

  async createInvoicePaymentRecord(paymentData: {
    invoice_id: string;
    amount: number;
    currency: string;
    payment_method: string;
    payment_reference: string;
    status: string;
  }) {
    try {
      const { error } = await supabase
        .from('finance_invoice_payments')
        .insert({
          invoice_id: paymentData.invoice_id,
          amount: paymentData.amount,
          payment_method: paymentData.payment_method,
          payment_date: new Date().toISOString().split('T')[0],
          reference_number: paymentData.payment_reference,
          notes: `Online payment via ${paymentData.payment_method}`
        });

      if (error) {
        console.error('Error creating invoice payment record:', error);
        throw error;
      }
    } catch (error) {
      console.error('Failed to create invoice payment record:', error);
    }
  },

  async verifyInvoicePayment(reference: string, invoiceId: string): Promise<boolean> {
    try {
      // Verify payment with gateway
      const { data, error } = await supabase.functions.invoke('verify-payment', {
        body: { reference }
      });

      if (error) {
        console.error('Payment verification error:', error);
        return false;
      }

      if (data?.verified) {
        // Update invoice status to paid
        const { error: updateError } = await supabase
          .from('finance_invoices')
          .update({ 
            status: 'paid',
            paid_date: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('id', invoiceId);

        if (updateError) {
          console.error('Error updating invoice status:', updateError);
          return false;
        }

        return true;
      }

      return false;
    } catch (error) {
      console.error('Error verifying invoice payment:', error);
      return false;
    }
  },

  async generatePaymentLink(invoiceId: string): Promise<string> {
    const baseUrl = window.location.origin;
    return `${baseUrl}/invoice-payment/${invoiceId}`;
  }
};