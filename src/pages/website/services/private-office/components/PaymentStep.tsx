import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CreditCard, Loader2, Shield } from 'lucide-react';

interface PaymentStepProps {
  termsAgreed: boolean;
  selectedProvider: 'paystack' | 'flutterwave' | null;
  isProcessing: boolean;
  totals: { deposit: number; rent: number; addons: number; total: number };
  onTermsChange: (agreed: boolean) => void;
  onPaymentSubmit: (provider: 'paystack' | 'flutterwave') => void;
}

const PaymentStep: React.FC<PaymentStepProps> = ({
  termsAgreed,
  selectedProvider,
  isProcessing,
  totals,
  onTermsChange,
  onPaymentSubmit
}) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(price);
  };

  const [localProvider, setLocalProvider] = React.useState<'paystack' | 'flutterwave'>('paystack');

  return (
    <div className="space-y-6">
      {/* Payment Method Selection */}
      <div className="space-y-4">
        <Label className="text-base font-semibold">Select Payment Method</Label>
        <RadioGroup
          value={localProvider}
          onValueChange={(value) => setLocalProvider(value as 'paystack' | 'flutterwave')}
          className="space-y-3"
        >
          <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-muted/50">
            <RadioGroupItem value="paystack" id="paystack" />
            <div className="flex items-center gap-3 flex-1">
              <CreditCard className="h-5 w-5 text-primary" />
              <div>
                <Label htmlFor="paystack" className="font-medium cursor-pointer">
                  Paystack
                </Label>
                <p className="text-sm text-muted-foreground">Pay with cards, bank transfer, or USSD</p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-muted/50">
            <RadioGroupItem value="flutterwave" id="flutterwave" />
            <div className="flex items-center gap-3 flex-1">
              <CreditCard className="h-5 w-5 text-secondary" />
              <div>
                <Label htmlFor="flutterwave" className="font-medium cursor-pointer">
                  Flutterwave
                </Label>
                <p className="text-sm text-muted-foreground">Multiple payment options available</p>
              </div>
            </div>
          </div>
        </RadioGroup>
      </div>

      {/* Terms Agreement */}
      <div className="flex items-start space-x-3 p-4 bg-muted/50 rounded-lg">
        <Checkbox
          id="terms"
          checked={termsAgreed}
          onCheckedChange={(checked) => onTermsChange(checked === true)}
        />
        <div className="space-y-1">
          <Label htmlFor="terms" className="cursor-pointer">
            I agree to the Terms of Service and Privacy Policy
          </Label>
          <p className="text-xs text-muted-foreground">
            By proceeding, you agree to our lease terms and conditions.
          </p>
        </div>
      </div>

      {/* Payment Summary */}
      <Card className="border-primary bg-primary/5">
        <CardContent className="p-4">
          <div className="flex justify-between items-center mb-4">
            <span className="font-semibold">Total Amount</span>
            <span className="text-2xl font-bold text-primary">{formatPrice(totals.total)}</span>
          </div>
          <Button
            className="w-full"
            size="lg"
            disabled={!termsAgreed || isProcessing}
            onClick={() => onPaymentSubmit(localProvider)}
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="mr-2 h-4 w-4" />
                Pay {formatPrice(totals.total)}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Security Notice */}
      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <Shield className="h-4 w-4" />
        <span>Your payment is secured with 256-bit SSL encryption</span>
      </div>
    </div>
  );
};

export default PaymentStep;
