import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Mail, Download } from 'lucide-react';
import InvoicePDFGenerator from './InvoicePDFGenerator';
import PaymentTracker from './PaymentTracker';
import InvoiceEmailSender from './InvoiceEmailSender';

interface EnhancedInvoice {
  id: string;
  invoice_number: string;
  customer?: {
    business_name?: string;
    contact_person?: string;
    email?: string;
    address?: string;
    phone?: string;
  };
  items: Array<{
    id: string;
    description: string;
    quantity: number;
    unit_price: number;
    total_amount: number;
  }>;
  invoice_date: string;
  due_date: string;
  status: string;
  subtotal_amount: number;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
  notes?: string;
  payment_terms?: string;
}

interface EnhancedInvoiceTableProps {
  invoices: EnhancedInvoice[];
  onViewInvoice: (id: string) => void;
  onInvoiceUpdate?: () => void;
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'paid':
      return <Badge className="bg-green-100 text-green-800">Paid</Badge>;
    case 'sent':
      return <Badge className="bg-blue-100 text-blue-800">Sent</Badge>;
    case 'partially_paid':
      return <Badge className="bg-yellow-100 text-yellow-800">Partially Paid</Badge>;
    case 'overdue':
      return <Badge className="bg-red-100 text-red-800">Overdue</Badge>;
    case 'draft':
      return <Badge variant="outline">Draft</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

const EnhancedInvoiceTable: React.FC<EnhancedInvoiceTableProps> = ({
  invoices,
  onViewInvoice,
  onInvoiceUpdate
}) => {
  if (invoices.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No invoices found</p>
        <p className="text-sm">Create your first invoice to get started</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice #</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Due Date</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="w-[200px]">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableCell className="font-medium">
              {invoice.invoice_number}
            </TableCell>
            <TableCell>
              <div>
                <div className="font-medium">
                  {invoice.customer?.business_name || 'Unknown Customer'}
                </div>
                {invoice.customer?.contact_person && (
                  <div className="text-sm text-muted-foreground">
                    {invoice.customer.contact_person}
                  </div>
                )}
              </div>
            </TableCell>
            <TableCell>
              {new Date(invoice.invoice_date).toLocaleDateString()}
            </TableCell>
            <TableCell>
              {new Date(invoice.due_date).toLocaleDateString()}
            </TableCell>
            <TableCell>
              <div className="font-medium">
                ${invoice.total_amount.toFixed(2)}
              </div>
            </TableCell>
            <TableCell>
              {getStatusBadge(invoice.status)}
            </TableCell>
            <TableCell>
              <div className="flex items-center space-x-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onViewInvoice(invoice.id)}
                >
                  <Eye className="w-4 h-4" />
                </Button>
                
                <InvoicePDFGenerator
                  invoice={{
                    id: invoice.id,
                    invoice_number: invoice.invoice_number,
                    invoice_date: invoice.invoice_date,
                    due_date: invoice.due_date,
                    customer: invoice.customer,
                    items: invoice.items,
                    subtotal_amount: invoice.subtotal_amount,
                    tax_rate: invoice.tax_rate,
                    tax_amount: invoice.tax_amount,
                    total_amount: invoice.total_amount,
                    notes: invoice.notes,
                    payment_terms: invoice.payment_terms,
                  }}
                />
                
                <InvoiceEmailSender
                  invoice={{
                    id: invoice.id,
                    invoice_number: invoice.invoice_number,
                    customer: invoice.customer,
                    total_amount: invoice.total_amount,
                    due_date: invoice.due_date,
                  }}
                />
                
                <PaymentTracker
                  invoiceId={invoice.id}
                  invoiceNumber={invoice.invoice_number}
                  totalAmount={invoice.total_amount}
                  currentStatus={invoice.status}
                  onPaymentRecorded={() => onInvoiceUpdate?.()}
                />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default EnhancedInvoiceTable;