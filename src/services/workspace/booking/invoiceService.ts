import { supabase } from '@/integrations/supabase/client';
import { PricingBreakdown } from '@/utils/bookingPricing';

export interface CreateInvoiceParams {
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  bookingId: string;
  pricingBreakdown: PricingBreakdown;
  couponCode?: string;
  couponId?: string;
  resourceName: string;
  locationName: string;
}

export interface InvoiceResult {
  invoiceId: string;
  invoiceNumber: string;
  success: boolean;
  error?: string;
}

/**
 * Create or find a finance customer for the booking
 */
async function ensureFinanceCustomer(
  email: string,
  name: string,
  phone?: string,
  workspaceId?: string
): Promise<string | null> {
  try {
    // Try to find existing customer by email
    const { data: existing } = await supabase
      .from('finance_customers')
      .select('id')
      .eq('email', email.toLowerCase())
      .limit(1)
      .single();

    if (existing) {
      return existing.id;
    }

    // Create new customer
    const nameParts = name.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    const { data: newCustomer, error } = await supabase
      .from('finance_customers')
      .insert({
        email: email.toLowerCase(),
        first_name: firstName,
        last_name: lastName,
        phone,
        workspace_id: workspaceId,
        status: 'active'
      })
      .select('id')
      .single();

    if (error) {
      console.error('Error creating finance customer:', error);
      return null;
    }

    return newCustomer?.id || null;
  } catch (err) {
    console.error('Error in ensureFinanceCustomer:', err);
    return null;
  }
}

/**
 * Generate a unique invoice number via canonical DB RPC
 */
async function generateInvoiceNumber(): Promise<string> {
  const { data, error } = await supabase.rpc('rpc_generate_invoice_number');
  if (error || !data) {
    console.error('Invoice number RPC error:', error);
    return `WC-INV-${new Date().getFullYear()}-FALLBACK`;
  }
  return data;
}

/**
 * Create an invoice for a booking with line items
 */
export async function createBookingInvoice(
  params: CreateInvoiceParams
): Promise<InvoiceResult> {
  try {
    // ─── PAYMENT GUARD: prevent invoicing covered bookings ───
    const { data: bookingCheck } = await supabase
      .from('resource_bookings')
      .select('covered_by_plan')
      .eq('id', params.bookingId)
      .maybeSingle();

    if ((bookingCheck as any)?.covered_by_plan === true) {
      console.error('[INVARIANT VIOLATION] createBookingInvoice called on covered booking:', params.bookingId);
      return {
        invoiceId: '',
        invoiceNumber: '',
        success: false,
        error: 'Invariant violation: payment attempted on covered booking',
      };
    }
    // Get a default workspace ID for public bookings
    const { data: defaultWorkspace } = await supabase
      .from('workspaces')
      .select('id')
      .limit(1)
      .single();

    const workspaceId = defaultWorkspace?.id;

    // Ensure customer exists
    const customerId = await ensureFinanceCustomer(
      params.customerEmail,
      params.customerName,
      params.customerPhone,
      workspaceId
    );

    if (!customerId) {
      return { invoiceId: '', invoiceNumber: '', success: false, error: 'Failed to create customer' };
    }

    const invoiceNumber = await generateInvoiceNumber();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 1); // Due in 1 day

    // Create invoice
    const { data: invoice, error: invoiceError } = await (supabase
      .from('finance_invoices')
      .insert({
        customer_id: customerId,
        invoice_number: invoiceNumber,
        status: 'sent',
        invoice_date: new Date().toISOString().split('T')[0],
        due_date: dueDate.toISOString().split('T')[0],
        subtotal: params.pricingBreakdown.base + params.pricingBreakdown.addonsSubtotal,
        discount_amount: params.pricingBreakdown.discount,
        total_amount: params.pricingBreakdown.total,
        notes: `Booking for ${params.resourceName} at ${params.locationName}`,
        currency: 'NGN'
      } as any)
      .select('id, invoice_number')
      .single() as any);

    if (invoiceError || !invoice) {
      console.error('Error creating invoice:', invoiceError);
      return { invoiceId: '', invoiceNumber: '', success: false, error: 'Failed to create invoice' };
    }

    // Create invoice line items
    const lineItems = params.pricingBreakdown.items.map((item) => ({
      invoice_id: invoice.id,
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total_amount: item.total_amount,
    }));

    const { error: itemsError } = await supabase
      .from('finance_invoice_items')
      .insert(lineItems);

    if (itemsError) {
      console.error('Error creating invoice items:', itemsError);
      // Invoice was created, items failed - log but continue
    }

    // Record coupon redemption if applicable
    if (params.couponId && params.couponCode) {
      try {
        // Use type assertion since the function was just created
        await (supabase.rpc as any)('record_coupon_redemption', {
          p_coupon_id: params.couponId,
          p_email: params.customerEmail,
          p_booking_id: params.bookingId,
          p_invoice_id: invoice.id
        });
      } catch (couponErr) {
        console.error('Error recording coupon redemption:', couponErr);
        // Non-blocking
      }
    }

    return {
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoice_number,
      success: true
    };
  } catch (err) {
    console.error('Error in createBookingInvoice:', err);
    return { invoiceId: '', invoiceNumber: '', success: false, error: 'Unexpected error' };
  }
}

/**
 * Update booking with invoice linkage
 * Note: Uses 'as any' because columns were just added to schema
 */
export async function linkBookingToInvoice(
  bookingId: string,
  invoiceId: string,
  pricingBreakdown: PricingBreakdown,
  couponCode?: string
): Promise<boolean> {
  try {
    // Use raw update since new columns haven't regenerated types yet
    const { error } = await (supabase
      .from('resource_bookings')
      .update({
        invoice_id: invoiceId,
        coupon_code: couponCode || null,
        discount_amount: pricingBreakdown.discount,
        discount_reason: pricingBreakdown.discountReason || null,
        pricing_breakdown: pricingBreakdown
      } as any)
      .eq('id', bookingId) as any);

    if (error) {
      console.error('Error linking booking to invoice:', error);
      return false;
    }

    return true;
  } catch (err) {
    console.error('Error in linkBookingToInvoice:', err);
    return false;
  }
}
