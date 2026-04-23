import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, CreditCard, Building, Tag, Crown, Star, Zap } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { coursePaymentService } from '@/services/coursePaymentService';
import { toast } from 'sonner';

interface SubscriptionPurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  plan: {
    id: string;
    name: string;
    description: string | null;
    price: number;
    currency: string;
    billing_cycle: string;
    features: string[];
    trial_days: number;
  };
}

export const SubscriptionPurchaseModal: React.FC<SubscriptionPurchaseModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  plan
}) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'paystack' | 'flutterwave' | 'stripe'>('paystack');
  const [discountCode, setDiscountCode] = useState('');
  const [discountValidation, setDiscountValidation] = useState<any>(null);
  const [validatingDiscount, setValidatingDiscount] = useState(false);
  const [finalAmount, setFinalAmount] = useState(plan.price);

  const validateDiscountCode = async () => {
    if (!discountCode.trim()) {
      setDiscountValidation(null);
      setFinalAmount(plan.price);
      return;
    }

    setValidatingDiscount(true);
    try {
      const validation = await coursePaymentService.validateDiscountCode(
        discountCode,
        plan.price,
        'subscriptions'
      );

      setDiscountValidation(validation);
      if (validation.valid) {
        setFinalAmount(validation.final_amount || plan.price);
        toast.success(validation.message);
      } else {
        toast.error(validation.message);
        setFinalAmount(plan.price);
      }
    } catch (error) {
      toast.error('Failed to validate discount code');
      setDiscountValidation(null);
      setFinalAmount(plan.price);
    } finally {
      setValidatingDiscount(false);
    }
  };

  const handleSubscribe = async () => {
    if (!user) {
      toast.error('Please login to subscribe');
      return;
    }

    setLoading(true);
    try {
      const result = await coursePaymentService.processSubscriptionPayment({
        planId: plan.id,
        customerName: `${user.user_metadata?.first_name || ''} ${user.user_metadata?.last_name || ''}`.trim(),
        customerEmail: user.email || '',
        paymentMethod,
        discountCode: discountValidation?.valid ? discountCode : undefined
      });

      if (result.success && result.redirectUrl) {
        // Redirect to payment gateway
        window.open(result.redirectUrl, '_blank');
        onClose();
        onSuccess?.();
        toast.success('Redirecting to payment...');
      } else {
        toast.error(result.message || 'Subscription initiation failed');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to process subscription');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number, currency: string = 'NGN') => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const formatBillingCycle = (cycle: string) => {
    return cycle.charAt(0).toUpperCase() + cycle.slice(1);
  };

  const getPlanIcon = (planName: string) => {
    if (planName.toLowerCase().includes('basic')) return <Star className="h-5 w-5" />;
    if (planName.toLowerCase().includes('premium')) return <Crown className="h-5 w-5" />;
    return <Zap className="h-5 w-5" />;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle>Subscribe to Plan</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Plan Details */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                {getPlanIcon(plan.name)}
                <h3 className="font-semibold text-lg">{plan.name}</h3>
              </div>
              {plan.description && (
                <p className="text-muted-foreground text-sm mb-3">{plan.description}</p>
              )}
              
              {plan.trial_days > 0 && (
                <Badge variant="outline" className="mb-3">
                  {plan.trial_days} days free trial
                </Badge>
              )}

              <div className="space-y-2 mb-4">
                {plan.features.slice(0, 3).map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                    <span>{feature}</span>
                  </div>
                ))}
                {plan.features.length > 3 && (
                  <div className="text-sm text-muted-foreground">
                    +{plan.features.length - 3} more features
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Price:</span>
                <div className="text-right">
                  {discountValidation?.valid && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatCurrency(plan.price, plan.currency)}
                    </span>
                  )}
                  <div className="text-lg font-bold text-primary">
                    {formatCurrency(finalAmount, plan.currency)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    per {formatBillingCycle(plan.billing_cycle)}
                  </div>
                  {discountValidation?.valid && (
                    <span className="text-sm text-green-600">
                      Save {formatCurrency(discountValidation.discount_amount, plan.currency)}
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Discount Code */}
          <div className="space-y-2">
            <Label htmlFor="discount-code" className="flex items-center gap-2">
              <Tag className="h-4 w-4" />
              Discount Code (Optional)
            </Label>
            <div className="flex gap-2">
              <Input
                id="discount-code"
                placeholder="Enter discount code"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value)}
                className="flex-1"
              />
              <Button
                variant="outline"
                onClick={validateDiscountCode}
                disabled={validatingDiscount}
                size="sm"
              >
                {validatingDiscount ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  'Apply'
                )}
              </Button>
            </div>
            {discountValidation && (
              <p className={`text-sm ${discountValidation.valid ? 'text-green-600' : 'text-red-600'}`}>
                {discountValidation.message}
              </p>
            )}
          </div>

          {/* Payment Method */}
          <div className="space-y-3">
            <Label>Payment Method</Label>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod as any}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="paystack" id="paystack" />
                <Label htmlFor="paystack" className="flex items-center gap-2 cursor-pointer">
                  <CreditCard className="h-4 w-4" />
                  Paystack
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="flutterwave" id="flutterwave" />
                <Label htmlFor="flutterwave" className="flex items-center gap-2 cursor-pointer">
                  <CreditCard className="h-4 w-4" />
                  Flutterwave
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="stripe" id="stripe" />
                <Label htmlFor="stripe" className="flex items-center gap-2 cursor-pointer">
                  <Building className="h-4 w-4" />
                  Stripe
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleSubscribe} 
              disabled={loading}
              className="flex-1"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                `Subscribe for ${formatCurrency(finalAmount, plan.currency)}`
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};