/**
 * Step: Coworking Review & Pay
 * Order summary with payment provider selection
 * Shows day pass date when applicable.
 */

import React from 'react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { 
  MapPin, 
  Calendar, 
  Package, 
  CreditCard,
  Shield,
  ArrowRight,
  CheckCircle2,
  Mail
} from 'lucide-react';
import { formatNaira } from '@/hooks/coworking/useCoworkingPricing';
import type { 
  CoworkingLocationWithPricing, 
  CoworkingPassType, 
  CoworkingPackage,
  CoworkingPriceBreakdown 
} from '@/types/coworking';

interface CoworkingReviewStepProps {
  location: CoworkingLocationWithPricing;
  passType: CoworkingPassType;
  tier: 'standard' | 'premium';
  selectedPackages: CoworkingPackage[];
  priceBreakdown: CoworkingPriceBreakdown;
  paymentProvider: 'paystack' | 'flutterwave';
  onPaymentProviderChange: (provider: 'paystack' | 'flutterwave') => void;
  onConfirm: () => void;
  isProcessing?: boolean;
  /** Selected date for day/hour passes */
  selectedDate?: Date;
}

export const CoworkingReviewStep: React.FC<CoworkingReviewStepProps> = ({
  location,
  passType,
  tier,
  selectedPackages,
  priceBreakdown,
  paymentProvider,
  onPaymentProviderChange,
  onConfirm,
  isProcessing,
  selectedDate
}) => {
  const isMembership = passType.code === 'month';

  return (
    <div className="max-w-lg mx-auto">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold mb-1">Review Your Order</h3>
        <p className="text-sm text-muted-foreground">
          Confirm your selection and proceed to payment
        </p>
      </div>

      {/* Order Summary Card */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-primary" />
            Order Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Location */}
          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">{location.name}</p>
              <p className="text-sm text-muted-foreground">{location.address}</p>
            </div>
          </div>
          
          {/* Pass Type */}
          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="font-medium">{passType.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="capitalize text-xs">
                  {tier}
                </Badge>
                {isMembership && (
                  <Badge variant="outline" className="text-xs">
                    Monthly Membership
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Day Pass Date (if applicable) */}
          {selectedDate && (
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Day Pass Date</p>
                <p className="font-medium">{format(selectedDate, 'EEEE, d MMMM yyyy')}</p>
              </div>
            </div>
          )}

          {/* Packages */}
          {selectedPackages.length > 0 && (
            <div className="flex items-start gap-3">
              <Package className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="font-medium">Add-ons</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedPackages.map(pkg => (
                    <Badge key={pkg.id} variant="outline" className="text-xs">
                      {pkg.name}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          <Separator />
          
          {/* Price Breakdown */}
          <div className="space-y-2 text-sm">
            {priceBreakdown.items.map((item, idx) => (
              <div key={idx} className="flex justify-between">
                <span className="text-muted-foreground">{item.label}</span>
                <span>{formatNaira(item.amount)}</span>
              </div>
            ))}
            
            <Separator className="my-2" />
            
            <div className="flex justify-between font-semibold text-base">
              <span>Total</span>
              <span className="text-primary">{formatNaira(priceBreakdown.total)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Provider Selection */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            Payment Method
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup 
            value={paymentProvider} 
            onValueChange={(v) => onPaymentProviderChange(v as 'paystack' | 'flutterwave')}
            className="grid grid-cols-2 gap-3"
          >
            <div>
              <RadioGroupItem value="paystack" id="paystack" className="peer sr-only" />
              <Label
                htmlFor="paystack"
                className="flex flex-col items-center rounded-lg border-2 p-4 cursor-pointer transition-all
                  peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5
                  hover:border-primary/50
                "
              >
                <span className="font-semibold text-primary">Paystack</span>
                <span className="text-xs text-muted-foreground mt-1">Cards, Bank, USSD</span>
              </Label>
            </div>
            <div>
              <RadioGroupItem value="flutterwave" id="flutterwave" className="peer sr-only" />
              <Label
                htmlFor="flutterwave"
                className="flex flex-col items-center rounded-lg border-2 p-4 cursor-pointer transition-all
                  peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5
                  hover:border-primary/50
                "
              >
                <span className="font-semibold text-orange-500">Flutterwave</span>
                <span className="text-xs text-muted-foreground mt-1">Cards, Transfer</span>
              </Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Email Notice */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6 justify-center">
        <Mail className="h-4 w-4" />
        <span>Invoice and receipt will be sent to your email</span>
      </div>

      {/* Confirm Button */}
      <Button 
        className="w-full h-12 text-base"
        size="lg"
        onClick={onConfirm}
        disabled={isProcessing}
      >
        {isProcessing ? (
          <span className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
            Processing...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            {isMembership ? 'Start Membership' : 'Get Access Pass'}
            <ArrowRight className="h-4 w-4" />
          </span>
        )}
      </Button>

      {/* Security Badge */}
      <div className="flex items-center justify-center gap-2 mt-4 text-xs text-muted-foreground">
        <Shield className="h-3.5 w-3.5" />
        <span>Secure payment powered by {paymentProvider === 'paystack' ? 'Paystack' : 'Flutterwave'}</span>
      </div>
    </div>
  );
};

export default CoworkingReviewStep;
