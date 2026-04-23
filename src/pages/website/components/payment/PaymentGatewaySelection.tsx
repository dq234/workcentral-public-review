
import React from 'react';
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2 } from 'lucide-react';

interface PaymentGatewaySelectionProps {
  selectedGateway: string;
  onGatewayChange: (gateway: string) => void;
  disabled?: boolean;
}

const PaymentGatewaySelection: React.FC<PaymentGatewaySelectionProps> = ({
  selectedGateway,
  onGatewayChange,
  disabled = false
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Select Payment Gateway</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={selectedGateway} onValueChange={onGatewayChange}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="paystack" disabled={disabled}>Paystack</TabsTrigger>
            <TabsTrigger value="flutterwave" disabled={disabled}>Flutterwave</TabsTrigger>
            <TabsTrigger value="stripe" disabled={disabled}>Stripe</TabsTrigger>
          </TabsList>
          
          <TabsContent value="paystack" className="pt-4">
            <div className="text-center space-y-2">
              <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto" />
              <p>Pay securely with Paystack</p>
              <p className="text-sm text-muted-foreground">
                Supports all major banks and cards in Nigeria
              </p>
            </div>
          </TabsContent>
          
          <TabsContent value="flutterwave" className="pt-4">
            <div className="text-center space-y-2">
              <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto" />
              <p>Pay securely with Flutterwave</p>
              <p className="text-sm text-muted-foreground">
                Secure payment across Africa and globally
              </p>
            </div>
          </TabsContent>
          
          <TabsContent value="stripe" className="pt-4">
            <div className="text-center space-y-2">
              <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto" />
              <p>Pay securely with Stripe</p>
              <p className="text-sm text-muted-foreground">
                International payments made simple
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default PaymentGatewaySelection;
