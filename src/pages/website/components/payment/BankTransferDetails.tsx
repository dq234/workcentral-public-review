
import React from 'react';
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface BankTransferDetailsProps {
  orderId: string;
}

const BankTransferDetails: React.FC<BankTransferDetailsProps> = ({ orderId }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Bank Transfer Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Bank Name:</span>
            <span className="font-medium">First Bank Nigeria</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Account Name:</span>
            <span className="font-medium">Office Solutions Ltd</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Account Number:</span>
            <span className="font-medium">1234567890</span>
          </div>
        </div>
        
        <Separator />
        
        <div className="text-sm text-muted-foreground space-y-3">
          <p>Please note:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Use your Order ID ({orderId}) as payment reference</li>
            <li>Payment confirmation may take 1-2 business days</li>
            <li>Send your payment proof to info@officesolutions.com</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default BankTransferDetails;
