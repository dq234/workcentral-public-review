
import React, { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface PaymentDetailsType {
  reference?: string;
  [key: string]: any;
}

interface DownloadableReceiptProps {
  paymentDetails: PaymentDetailsType | null;
}

const DownloadableReceipt: React.FC<DownloadableReceiptProps> = ({
  paymentDetails,
}) => {
  const [downloading, setDownloading] = useState(false);

  const handleDownloadReceipt = async () => {
    if (!paymentDetails?.reference) return;

    // Check auth — receipt requires authentication
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData?.session) {
      toast.error("Please log in to download your receipt.");
      return;
    }

    setDownloading(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-receipt', {
        body: { reference: paymentDetails.reference },
      });

      if (error) throw error;

      // Stable contract: prefer pdf_base64, fall back to legacy pdf key
      const base64Data = data?.pdf_base64 || data?.pdf;
      const contentType = data?.content_type || 'application/pdf';
      const filename = data?.filename || `Workcentral-Receipt-${paymentDetails.reference}.pdf`;

      if (!base64Data) {
        throw new Error("No receipt data returned");
      }

      // Validate PDF header — first bytes must be %PDF-
      const headerCheck = atob(base64Data.slice(0, 8));
      if (!headerCheck.startsWith('%PDF-')) {
        console.error("Receipt validation failed: response is not a valid PDF");
        throw new Error("Invalid receipt format — not a PDF");
      }

      const binaryStr = atob(base64Data);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: contentType });
      const url = URL.createObjectURL(blob);
      // Safari/iOS: window.open fallback since download attr is unsupported
      const isSafariIOS = /iP(hone|ad|od)/i.test(navigator.userAgent) ||
        (/Safari/i.test(navigator.userAgent) && !/Chrome/i.test(navigator.userAgent));

      if (isSafariIOS) {
        window.open(url, '_blank');
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      } else {
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }, 150);
      }
      toast.success("Receipt downloaded!");
    } catch (err) {
      console.error("Receipt download error:", err);
      toast.error("Failed to download receipt. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="mt-6">
      <Button
        onClick={handleDownloadReceipt}
        variant="outline"
        className="w-full md:w-auto flex items-center justify-center"
        disabled={!paymentDetails?.reference || downloading}
      >
        {downloading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <FileDown className="mr-2 h-4 w-4" />
            Download Receipt (PDF)
          </>
        )}
      </Button>
    </div>
  );
};

export default DownloadableReceipt;
