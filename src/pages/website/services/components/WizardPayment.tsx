
import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { CreditCard, Shield, Loader2 } from 'lucide-react';
import { PaymentGateway } from '@/components/virtual-office/types';

interface WizardPaymentProps {
  termsAgreed: boolean;
  selectedGateway?: PaymentGateway;
  isProcessing: boolean;
  onTermsChange: (agreed: boolean) => void;
  onGatewaySelect: (gateway: PaymentGateway) => void;
}

const paymentGateways = [
  {
    id: 'paystack' as PaymentGateway,
    name: 'Paystack',
    description: 'Pay with card, bank transfer, or USSD',
    icon: '💳',
    recommended: true
  },
  {
    id: 'flutterwave' as PaymentGateway,
    name: 'Flutterwave',
    description: 'Pay with card, bank transfer, or mobile money',
    icon: '🦋',
    recommended: false
  },
  {
    id: 'stripe' as PaymentGateway,
    name: 'Stripe',
    description: 'International cards (Visa, Mastercard, Amex)',
    icon: '💎',
    recommended: false
  }
];

const WizardPayment: React.FC<WizardPaymentProps> = ({
  termsAgreed,
  selectedGateway,
  isProcessing,
  onTermsChange,
  onGatewaySelect
}) => {
  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <p className="text-muted-foreground">
          Choose your preferred payment method to complete your subscription.
        </p>
      </div>

      {/* Terms & Conditions */}
      <div className="bg-muted/50 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Checkbox
            id="terms"
            checked={termsAgreed}
            onCheckedChange={(checked) => onTermsChange(checked as boolean)}
          />
          <div className="space-y-1">
            <Label htmlFor="terms" className="text-sm font-medium cursor-pointer">
              I agree to the Terms of Service and Privacy Policy *
            </Label>
            <p className="text-xs text-muted-foreground">
              By subscribing, you agree to our{' '}
              <a href="/terms" className="text-primary hover:underline" target="_blank">
                Terms of Service
              </a>
              {' '}and{' '}
              <a href="/privacy" className="text-primary hover:underline" target="_blank">
                Privacy Policy
              </a>
              . Your subscription will auto-renew unless cancelled.
            </p>
          </div>
        </div>
      </div>

      {/* Payment Gateways */}
      <div>
        <h3 className="font-medium mb-4">Select Payment Method</h3>
        <div className="space-y-3">
          {paymentGateways.map((gateway) => (
            <Card
              key={gateway.id}
              className={`p-4 transition-all ${
                !termsAgreed ? 'opacity-50' : 'hover:border-primary/50 cursor-pointer'
              } ${selectedGateway === gateway.id ? 'border-primary ring-2 ring-primary/20' : ''}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-2xl">{gateway.icon}</div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{gateway.name}</p>
                      {gateway.recommended && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{gateway.description}</p>
                  </div>
                </div>
                
                <Button
                  onClick={() => onGatewaySelect(gateway.id)}
                  disabled={!termsAgreed || isProcessing}
                  variant={gateway.recommended ? 'default' : 'outline'}
                  className="min-w-[120px]"
                >
                  {isProcessing && selectedGateway === gateway.id ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2 h-4 w-4" />
                      Pay Now
                    </>
                  )}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Security Note */}
      <div className="flex items-center gap-3 bg-green-50 dark:bg-green-950/20 rounded-lg p-4">
        <Shield className="h-5 w-5 text-green-600" />
        <div>
          <p className="text-sm font-medium text-green-800 dark:text-green-200">
            Secure Payment
          </p>
          <p className="text-xs text-green-600 dark:text-green-400">
            Your payment information is encrypted and secure. We never store your card details.
          </p>
        </div>
      </div>
    </div>
  );
};

export default WizardPayment;
