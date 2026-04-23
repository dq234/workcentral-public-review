import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MoreHorizontal, CreditCard, Copy, Send, FileText, ExternalLink } from 'lucide-react';
import { InvoicePaymentModal } from '@/components/accounting/InvoicePaymentModal';
import { invoicePaymentService } from '@/services/invoicePaymentService';
import { toast } from 'sonner';

interface InvoiceActionsProps {
  invoice: {
    id: string;
    invoice_number: string;
    total_amount: number;
    currency?: string;
    status: string;
    customer?: {
      name: string;
      email: string;
    };
  };
  onStatusUpdate?: () => void;
}

export const InvoiceActions: React.FC<InvoiceActionsProps> = ({ 
  invoice, 
  onStatusUpdate 
}) => {
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentLinkDialogOpen, setPaymentLinkDialogOpen] = useState(false);
  const [paymentLink, setPaymentLink] = useState('');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'sent':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'overdue':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'partially_paid':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const generatePaymentLink = async () => {
    try {
      const link = await invoicePaymentService.generatePaymentLink(invoice.id);
      setPaymentLink(link);
      setPaymentLinkDialogOpen(true);
    } catch (error) {
      toast.error('Failed to generate payment link');
    }
  };

  const copyPaymentLink = async () => {
    try {
      await navigator.clipboard.writeText(paymentLink);
      toast.success('Payment link copied to clipboard');
    } catch (error) {
      toast.error('Failed to copy payment link');
    }
  };

  const canAcceptPayment = invoice.status !== 'paid';

  return (
    <div className="flex items-center gap-2">
      <Badge className={getStatusColor(invoice.status)}>
        {invoice.status.replace('_', ' ').toUpperCase()}
      </Badge>

      {canAcceptPayment && (
        <Button
          size="sm"
          onClick={() => setPaymentModalOpen(true)}
          className="bg-primary hover:bg-primary/90"
        >
          <CreditCard className="w-4 h-4 mr-2" />
          Pay Now
        </Button>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm">
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => window.open(`/invoice/${invoice.id}`, '_blank')}>
            <FileText className="w-4 h-4 mr-2" />
            View Invoice
          </DropdownMenuItem>
          
          {canAcceptPayment && (
            <>
              <DropdownMenuItem onClick={generatePaymentLink}>
                <ExternalLink className="w-4 h-4 mr-2" />
                Generate Payment Link
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={() => setPaymentModalOpen(true)}>
                <CreditCard className="w-4 h-4 mr-2" />
                Accept Payment
              </DropdownMenuItem>
            </>
          )}
          
          <DropdownMenuItem>
            <Send className="w-4 h-4 mr-2" />
            Send Reminder
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Payment Modal */}
      <InvoicePaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        invoice={invoice}
      />

      {/* Payment Link Dialog */}
      <Dialog open={paymentLinkDialogOpen} onOpenChange={setPaymentLinkDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Payment Link Generated</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="payment-link">Share this link with your customer:</Label>
              <div className="flex mt-2">
                <Input
                  id="payment-link"
                  value={paymentLink}
                  readOnly
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="ml-2"
                  onClick={copyPaymentLink}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              Your customer can use this link to pay the invoice online using their preferred payment method.
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};