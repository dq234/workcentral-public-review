export type InvoiceSource = 'booking' | 'subscription' | 'virtual_office' | 'finance' | 'coworking' | 'private_office';
export type PayerType = 'customer' | 'company' | 'vo_customer';

export interface CanonicalInvoice {
  id: string;
  invoice_number: string | null;
  invoice_source: InvoiceSource;
  source_reference_id: string | null;
  payer_id: string | null;
  payer_type: PayerType;
  workspace_id: string | null;
  total: number;
  tax: number;
  subtotal: number;
  currency: string;
  status: string;
  issued_at: string | null;
  due_at: string | null;
  paid_at: string | null;
  pdf_url: string | null;
  notes: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface CanonicalInvoiceSummary {
  total_invoices: number;
  total_revenue: number;
  total_outstanding: number;
  total_overdue: number;
  by_source: Record<InvoiceSource, number>;
  by_status: {
    paid: number;
    pending: number;
    overdue: number;
    void: number;
  };
}
