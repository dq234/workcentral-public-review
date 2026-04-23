/**
 * Branded Invoice PDF Service
 * 
 * Client-side service for generating and downloading branded invoice PDFs
 * across ALL service types (VO, Coworking, PO, Booking, Finance).
 * Calls the `generate-branded-invoice-pdf` edge function.
 */

import { supabase } from '@/integrations/supabase/client';

export type InvoicePdfSource = 'vo' | 'coworking' | 'private_office' | 'booking' | 'finance' | 'canonical';

interface GenerateInvoicePdfParams {
  source: InvoicePdfSource;
  invoiceId: string;
  workspaceId?: string;
}

interface InvoicePdfResult {
  success: boolean;
  pdfBase64?: string;
  filename?: string;
  invoiceNumber?: string;
  error?: string;
}

/**
 * Generate a branded invoice PDF via edge function
 */
export async function generateBrandedInvoicePdf(
  params: GenerateInvoicePdfParams
): Promise<InvoicePdfResult> {
  try {
    const { data, error } = await supabase.functions.invoke('generate-branded-invoice-pdf', {
      body: {
        source: params.source,
        invoice_id: params.invoiceId,
        workspace_id: params.workspaceId,
      },
    });

    if (error) {
      console.error('Invoice PDF generation error:', error);
      return { success: false, error: error.message || 'Failed to generate invoice PDF' };
    }

    if (!data?.success || !data?.pdf_base64) {
      return { success: false, error: data?.error || 'No PDF data returned' };
    }

    return {
      success: true,
      pdfBase64: data.pdf_base64,
      filename: data.filename,
      invoiceNumber: data.invoice_number,
    };
  } catch (err) {
    console.error('Invoice PDF service error:', err);
    return { success: false, error: 'Unexpected error generating invoice PDF' };
  }
}

/**
 * Download a branded invoice PDF (triggers browser download)
 */
export async function downloadBrandedInvoicePdf(
  params: GenerateInvoicePdfParams
): Promise<boolean> {
  const result = await generateBrandedInvoicePdf(params);

  if (!result.success || !result.pdfBase64) {
    console.error('Failed to generate PDF:', result.error);
    return false;
  }

  try {
    // Decode base64 to binary
    const binaryString = atob(result.pdfBase64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    // Create blob and trigger download
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.filename || `Workcentral-Invoice-${Date.now()}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return true;
  } catch (err) {
    console.error('Error downloading PDF:', err);
    return false;
  }
}

/**
 * Map from canonical invoice source to PDF source type
 */
export function mapCanonicalSourceToPdfSource(invoiceSource: string): InvoicePdfSource {
  switch (invoiceSource) {
    case 'virtual_office':
    case 'vo':
      return 'vo';
    case 'coworking':
      return 'coworking';
    case 'private_office':
    case 'po':
      return 'private_office';
    case 'booking':
    case 'room_booking':
      return 'booking';
    case 'finance':
    case 'manual':
    case 'general':
      return 'finance';
    default:
      return 'canonical';
  }
}
