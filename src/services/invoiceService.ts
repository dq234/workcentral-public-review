
import { supabase } from '@/integrations/supabase/client';
import { generateCanonicalInvoice } from '@/services/canonicalInvoiceAdapter';
import { Transaction } from '@/pages/app/tools/crm/types';

export interface InvoiceData {
  customer_id?: string;
  invoice_number: string;
  invoice_date: string;
  due_date?: string;
  subtotal_amount: number;
  tax_amount?: number;
  discount_amount?: number;
  total_amount: number;
  status: 'pending' | 'completed' | 'cancelled' | 'failed';
  notes?: string;
  workspace_id?: string;
}

export interface InvoiceItem {
  invoice_id: string;
  product_id?: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  tax_rate?: number;
}

export const invoiceService = {
  /**
   * Generate invoice using canonical DB RPC.
   * Invoice number is DB-issued via generate_invoice_number().
   * Tax is computed via get_applicable_tax_policy().
   */
  async generateInvoice(invoiceData: Omit<InvoiceData, 'invoice_number'>): Promise<any> {
    try {
      // Route through canonical invoice adapter
      const result = await generateCanonicalInvoice('invoice', {
        amount: invoiceData.total_amount,
        workspace_id: invoiceData.workspace_id,
        metadata: { description: invoiceData.notes || 'General invoice' },
      });

      // Fetch the full record
      const { data, error } = await supabase
        .from('invoices')
        .select()
        .eq('id', result.invoice_id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error generating invoice:', error);
      throw error;
    }
  },

  async addInvoiceItems(items: Omit<InvoiceItem, 'id'>[]): Promise<void> {
    try {
      const { error } = await supabase
        .from('invoice_items')
        .insert(items);

      if (error) throw error;
    } catch (error) {
      console.error('Error adding invoice items:', error);
      throw error;
    }
  },

  async fetchInvoices(workspaceId?: string): Promise<any[]> {
    try {
      let query = supabase
        .from('invoices')
        .select(`
          *,
          customer:customers(*),
          items:invoice_items(*)
        `);

      if (workspaceId) {
        query = query.eq('workspace_id', workspaceId);
      }

      query = query.order('created_at', { ascending: false });

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching invoices:', error);
      return [];
    }
  },

  async updateInvoiceStatus(invoiceId: string, status: InvoiceData['status']): Promise<void> {
    try {
      const { error } = await supabase
        .from('invoices')
        .update({ status })
        .eq('id', invoiceId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating invoice status:', error);
      throw error;
    }
  },

  /**
   * Idempotent invoice generation for a booking via canonical RPC.
   * Uses rpc_generate_invoice_for_booking which handles:
   * - DB-issued invoice numbers (generate_invoice_number)
   * - DB-driven tax policy (get_applicable_tax_policy)
   * - Idempotency (one booking → one invoice)
   * - Audit logging
   */
  async generateInvoiceForBooking(bookingId: string): Promise<any> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase.rpc('rpc_generate_invoice_for_booking', {
        p_booking_id: bookingId,
        p_actor_id: user?.id || null,
        p_source: 'client_invoiceService',
        p_force: false
      });

      if (error) throw error;
      
      const result = data as any;
      if (!result?.success) {
        throw new Error(result?.error || 'Invoice generation failed');
      }

      return { id: result.invoice_id, invoice_number: result.invoice_number };
    } catch (error) {
      console.error('Error generating invoice for booking:', error);
      throw error;
    }
  },

  async generateInvoiceFromBooking(booking: any): Promise<any> {
    // Delegate to the idempotent version
    return this.generateInvoiceForBooking(booking.id);
  }
};
