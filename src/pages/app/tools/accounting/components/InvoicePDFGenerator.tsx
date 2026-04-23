import React from 'react';
import { jsPDF } from 'jspdf';
import { Button } from '@/components/ui/button';
import { Download, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
}

interface Invoice {
  id: string;
  invoice_number: string;
  invoice_date: string;
  due_date: string;
  customer?: {
    business_name?: string;
    contact_person?: string;
    email?: string;
    address?: string;
    phone?: string;
  };
  items: InvoiceItem[];
  subtotal_amount: number;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
  notes?: string;
  payment_terms?: string;
}

interface InvoicePDFGeneratorProps {
  invoice: Invoice;
  companyInfo?: {
    name: string;
    address: string;
    phone?: string;
    email?: string;
    website?: string;
    logo?: string;
  };
}

const InvoicePDFGenerator: React.FC<InvoicePDFGeneratorProps> = ({ 
  invoice, 
  companyInfo = {
    name: 'Your Company',
    address: '123 Business St, City, State 12345',
    phone: '(555) 123-4567',
    email: 'info@yourcompany.com'
  }
}) => {
  const { toast } = useToast();

  const generatePDF = () => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;

      // Header - Company Info
      doc.setFontSize(20);
      doc.setFont(undefined, 'bold');
      doc.text(companyInfo.name, 20, 30);
      
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      doc.text(companyInfo.address, 20, 40);
      if (companyInfo.phone) doc.text(companyInfo.phone, 20, 46);
      if (companyInfo.email) doc.text(companyInfo.email, 20, 52);

      // Invoice Title
      doc.setFontSize(24);
      doc.setFont(undefined, 'bold');
      doc.text('INVOICE', pageWidth - 60, 30);
      
      // Invoice Details
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      doc.text(`Invoice #: ${invoice.invoice_number}`, pageWidth - 80, 45);
      doc.text(`Date: ${new Date(invoice.invoice_date).toLocaleDateString()}`, pageWidth - 80, 52);
      doc.text(`Due Date: ${new Date(invoice.due_date).toLocaleDateString()}`, pageWidth - 80, 59);

      // Customer Info
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('Bill To:', 20, 80);
      
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      let yPos = 90;
      if (invoice.customer?.business_name) {
        doc.text(invoice.customer.business_name, 20, yPos);
        yPos += 6;
      }
      if (invoice.customer?.contact_person) {
        doc.text(invoice.customer.contact_person, 20, yPos);
        yPos += 6;
      }
      if (invoice.customer?.email) {
        doc.text(invoice.customer.email, 20, yPos);
        yPos += 6;
      }
      if (invoice.customer?.address) {
        doc.text(invoice.customer.address, 20, yPos);
        yPos += 6;
      }

      // Items Table Header
      const tableStartY = Math.max(yPos + 20, 120);
      doc.setFontSize(10);
      doc.setFont(undefined, 'bold');
      
      // Table headers
      doc.text('Description', 20, tableStartY);
      doc.text('Qty', 120, tableStartY);
      doc.text('Price', 140, tableStartY);
      doc.text('Total', 170, tableStartY);
      
      // Draw header line
      doc.line(20, tableStartY + 2, pageWidth - 20, tableStartY + 2);

      // Items
      doc.setFont(undefined, 'normal');
      let currentY = tableStartY + 10;
      
      invoice.items.forEach((item) => {
        if (currentY > pageHeight - 50) {
          doc.addPage();
          currentY = 30;
        }
        
        doc.text(item.description, 20, currentY);
        doc.text(item.quantity.toString(), 120, currentY);
        doc.text(`$${item.unit_price.toFixed(2)}`, 140, currentY);
        doc.text(`$${item.total_amount.toFixed(2)}`, 170, currentY);
        currentY += 8;
      });

      // Totals
      const totalsStartY = currentY + 10;
      doc.line(120, totalsStartY, pageWidth - 20, totalsStartY);
      
      doc.setFont(undefined, 'normal');
      doc.text('Subtotal:', 120, totalsStartY + 10);
      doc.text(`$${invoice.subtotal_amount.toFixed(2)}`, 170, totalsStartY + 10);
      
      if (invoice.tax_rate > 0) {
        doc.text(`Tax (${invoice.tax_rate}%):`, 120, totalsStartY + 18);
        doc.text(`$${invoice.tax_amount.toFixed(2)}`, 170, totalsStartY + 18);
      }
      
      doc.setFont(undefined, 'bold');
      doc.text('Total:', 120, totalsStartY + 26);
      doc.text(`$${invoice.total_amount.toFixed(2)}`, 170, totalsStartY + 26);

      // Payment Terms
      if (invoice.payment_terms) {
        doc.setFont(undefined, 'normal');
        doc.setFontSize(9);
        doc.text('Payment Terms:', 20, totalsStartY + 40);
        doc.text(invoice.payment_terms, 20, totalsStartY + 48);
      }

      // Notes
      if (invoice.notes) {
        doc.setFont(undefined, 'normal');
        doc.setFontSize(9);
        doc.text('Notes:', 20, totalsStartY + 60);
        const splitNotes = doc.splitTextToSize(invoice.notes, pageWidth - 40);
        doc.text(splitNotes, 20, totalsStartY + 68);
      }

      // Save the PDF
      doc.save(`invoice-${invoice.invoice_number}.pdf`);
      
      toast({
        title: "PDF Generated",
        description: `Invoice ${invoice.invoice_number} has been downloaded.`,
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: "Error",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Button onClick={generatePDF} variant="outline" size="sm">
      <Download className="w-4 h-4 mr-2" />
      Download PDF
    </Button>
  );
};

export default InvoicePDFGenerator;