/**
 * Canonical Invoice Generation Adapter
 * 
 * Routes invoice generation to the correct RPC/table based on payment context.
 * This is the ONLY entry point for programmatic invoice creation from client code.
 */
import { supabase } from '@/integrations/supabase/client';
import type { PaymentContextType } from '@/types/paymentContext';

/**
 * Get a DB-issued invoice number via canonical RPC.
 * All components needing invoice numbers must use this instead of calling the RPC directly.
 */
export async function getCanonicalInvoiceNumber(): Promise<string> {
  const { data, error } = await supabase.rpc('rpc_generate_invoice_number');
  if (error || !data) {
    console.error('Canonical invoice number RPC error:', error);
    return `WC-INV-${new Date().getFullYear()}-FALLBACK`;
  }
  return data;
}

interface InvoiceGenerationResult {
  invoice_id: string;
  invoice_number: string;
  source: 'booking' | 'subscription' | 'virtual_office' | 'general';
}

/**
 * Generate an invoice through the canonical adapter.
 * Each payment context routes to its dedicated RPC or table.
 */
export async function generateCanonicalInvoice(
  context: PaymentContextType,
  params: {
    booking_id?: string;
    subscription_id?: string;
    amount?: number;
    currency?: string;
    workspace_id?: string;
    metadata?: Record<string, unknown>;
  }
): Promise<InvoiceGenerationResult> {
  const { data: { user } } = await supabase.auth.getUser();

  switch (context) {
    case 'booking': {
      if (!params.booking_id) throw new Error('booking_id required for booking invoices');
      const { data, error } = await supabase.rpc('rpc_generate_invoice_for_booking', {
        p_booking_id: params.booking_id,
        p_actor_id: user?.id || null,
        p_source: 'canonical_adapter',
        p_force: false,
      });
      if (error) throw error;
      const result = data as any;
      if (!result?.success) throw new Error(result?.error || 'Booking invoice generation failed');
      return { invoice_id: result.invoice_id, invoice_number: result.invoice_number, source: 'booking' };
    }

    case 'private_office': {
      // Private office leases use the general invoices table via RPC
      const { data: invoiceNumber, error: numError } = await supabase.rpc('rpc_generate_invoice_number');
      if (numError) throw numError;

      const { data, error } = await supabase
        .from('invoices')
        .insert({
          invoice_number: invoiceNumber || `WC-INV-${new Date().getFullYear()}-FALLBACK`,
          total_amount: params.amount || 0,
          workspace_id: params.workspace_id,
          status: 'pending',
          invoice_date: new Date().toISOString(),
          notes: `Private office lease invoice`,
        })
        .select('id, invoice_number')
        .single();
      if (error) throw error;
      return { invoice_id: data.id, invoice_number: data.invoice_number, source: 'booking' };
    }

    case 'virtual_office':
    case 'coworking': {
      // VO invoices are created by edge functions (vo-create-subscription, vo-daily-renewals)
      // This adapter does not create them directly — they flow through the VO pipeline
      throw new Error(`${context} invoices are generated via dedicated edge functions, not the client adapter`);
    }

    case 'invoice': {
      // General/manual invoice via RPC
      const { data: invoiceNumber, error: numError } = await supabase.rpc('rpc_generate_invoice_number');
      if (numError) throw numError;

      const { data, error } = await supabase
        .from('invoices')
        .insert({
          invoice_number: invoiceNumber || `WC-INV-${new Date().getFullYear()}-FALLBACK`,
          total_amount: params.amount || 0,
          workspace_id: params.workspace_id,
          status: 'pending',
          invoice_date: new Date().toISOString(),
          notes: params.metadata?.description as string || 'Manual invoice',
        })
        .select('id, invoice_number')
        .single();
      if (error) throw error;
      return { invoice_id: data.id, invoice_number: data.invoice_number, source: 'general' };
    }

    default:
      throw new Error(`Unknown payment context: ${context}`);
  }
}
