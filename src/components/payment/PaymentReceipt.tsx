import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Receipt, 
  CreditCard, 
  Calendar,
  Mail,
  FileText,
  Download,
  Printer
} from 'lucide-react';

interface PaymentReceiptProps {
  paymentData: {
    reference: string;
    amount: number;
    currency: string;
    status: string;
    gateway: string;
    customerName: string;
    customerEmail: string;
    serviceName: string;
    serviceDescription: string;
    paidAt: string;
    invoiceNumber?: string;
  };
  onDownload?: () => void;
  onPrint?: () => void;
  onEmailReceipt?: () => void;
}

const PaymentReceipt: React.FC<PaymentReceiptProps> = ({
  paymentData,
  onDownload,
  onPrint,
  onEmailReceipt
}) => {
  const {
    reference,
    amount,
    currency,
    status,
    gateway,
    customerName,
    customerEmail,
    serviceName,
    serviceDescription,
    paidAt,
    invoiceNumber
  } = paymentData;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="text-center border-b">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Receipt className="h-6 w-6 text-green-600" />
          <CardTitle className="text-2xl">Payment Receipt</CardTitle>
        </div>
        <CardDescription>
          Thank you for your payment. Here are the details of your transaction.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Status Badge */}
        <div className="flex justify-center">
          <Badge className="bg-green-100 text-green-800 border-green-200 px-4 py-2">
            Payment Successful
          </Badge>
        </div>

        {/* Payment Summary */}
        <div className="text-center p-6 bg-muted/30 rounded-lg">
          <p className="text-3xl font-bold text-green-600">
            {currency} {amount.toLocaleString()}
          </p>
          <p className="text-muted-foreground mt-1">Total Amount Paid</p>
        </div>

        <Separator />

        {/* Service Information */}
        <div>
          <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Service Details
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Service:</span>
              <span className="font-medium">{serviceName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Description:</span>
              <span className="font-medium text-right max-w-xs">{serviceDescription}</span>
            </div>
          </div>
        </div>

        <Separator />

        {/* Payment Information */}
        <div>
          <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Payment Information
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment Reference:</span>
              <span className="font-mono font-medium">{reference}</span>
            </div>
            {invoiceNumber && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Invoice Number:</span>
                <span className="font-mono font-medium">{invoiceNumber}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment Method:</span>
              <span className="font-medium capitalize">{gateway}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status:</span>
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                {status}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date & Time:</span>
              <span className="font-medium">
                {new Date(paidAt).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <Separator />

        {/* Customer Information */}
        <div>
          <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Customer Information
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Name:</span>
              <span className="font-medium">{customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Email:</span>
              <span className="font-medium">{customerEmail}</span>
            </div>
          </div>
        </div>

        <Separator />

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 justify-center">
          {onDownload && (
            <Button onClick={onDownload} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          )}
          
          {onPrint && (
            <Button onClick={onPrint} variant="outline">
              <Printer className="h-4 w-4 mr-2" />
              Print Receipt
            </Button>
          )}
          
          {onEmailReceipt && (
            <Button onClick={onEmailReceipt} variant="outline">
              <Mail className="h-4 w-4 mr-2" />
              Email Receipt
            </Button>
          )}
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground pt-4 border-t">
          <p>This is a computer-generated receipt. No signature required.</p>
          <p className="mt-1">
            If you have any questions about this payment, please contact our support team.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default PaymentReceipt;