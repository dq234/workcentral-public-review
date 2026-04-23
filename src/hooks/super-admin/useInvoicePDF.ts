/**
 * Hook for managing invoice PDF generation
 * 
 * Now uses the branded invoice PDF edge function for all service types.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { logAdminAction, logFailedAdminAction } from '@/lib/audit/logAdminAction';
import { toast } from 'sonner';
import { 
  generateBrandedInvoicePdf, 
  downloadBrandedInvoicePdf, 
  type InvoicePdfSource 
} from '@/services/brandedInvoicePdfService';

export function useInvoicePDF() {
  const queryClient = useQueryClient();

  // Generate branded PDF for invoice
  const generatePDF = useMutation({
    mutationFn: async ({ 
      invoiceId, 
      source = 'finance',
      workspaceId 
    }: { 
      invoiceId: string; 
      source?: InvoicePdfSource;
      workspaceId?: string;
    }) => {
      try {
        const result = await generateBrandedInvoicePdf({
          source,
          invoiceId,
          workspaceId,
        });

        if (!result.success) {
          throw new Error(result.error || 'PDF generation failed');
        }

        await logAdminAction({
          eventType: 'invoice_pdf_generated',
          invoiceId,
          metadata: {
            invoice_number: result.invoiceNumber,
            source,
          }
        });

        return result;
      } catch (error) {
        await logFailedAdminAction(
          { eventType: 'invoice_pdf_generated', invoiceId },
          error instanceof Error ? error.message : 'Unknown error'
        );
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing-invoices'] });
      toast.success('Invoice PDF generated successfully');
    },
    onError: (error) => {
      toast.error(`Failed to generate PDF: ${error.message}`);
    }
  });

  // Download branded PDF
  const downloadPDF = async (
    invoiceId: string, 
    source: InvoicePdfSource = 'finance',
    workspaceId?: string
  ) => {
    try {
      return await downloadBrandedInvoicePdf({ source, invoiceId, workspaceId });
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('Failed to download PDF');
      return false;
    }
  };

  // Legacy: download from storage path (backwards compat)
  const downloadFromStorage = async (storagePath: string, fileName?: string) => {
    try {
      const { data, error } = await supabase.storage
        .from('invoices')
        .download(storagePath);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName || `invoice-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      return true;
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('Failed to download PDF');
      return false;
    }
  };

  // Get signed URL for PDF viewing
  const getSignedUrl = async (storagePath: string): Promise<string | null> => {
    try {
      const { data, error } = await supabase.storage
        .from('invoices')
        .createSignedUrl(storagePath, 3600);

      if (error) throw error;
      return data.signedUrl;
    } catch (error) {
      console.error('Failed to get signed URL:', error);
      return null;
    }
  };

  return {
    generatePDF: generatePDF.mutate,
    isGenerating: generatePDF.isPending,
    downloadPDF,
    downloadFromStorage,
    getSignedUrl
  };
}
