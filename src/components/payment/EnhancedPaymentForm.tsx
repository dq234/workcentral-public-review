import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { 
  CreditCard, 
  Smartphone, 
  Building2, 
  Shield, 
  Zap,
  Check,
  AlertCircle
} from 'lucide-react';

interface EnhancedPaymentFormProps {
  amount: number;
  currency?: string;
  serviceName: string;
  serviceDescription: string;
  customerEmail?: string;
  onSuccess?: (reference: string) => void;
  onError?: (error: string) => void;
}

const EnhancedPaymentForm: React.FC<EnhancedPaymentFormProps> = ({
  amount,
  currency = 'NGN',
  serviceName,
  serviceDescription,
  customerEmail = '',
  onSuccess,
  onError
}) => {
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: customerEmail,
    customerPhone: '',
    paymentMethod: 'paystack',
    agreeToTerms: false,
    savePaymentMethod: false
  });
  const [processing, setProcessing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const paymentMethods = [
    {
      id: 'paystack',
      name: 'Paystack',
      description: 'Cards, Bank Transfer, USSD',
      icon: CreditCard,
      fees: '1.5% + ₦100',
      popular: true
    },
    {
      id: 'flutterwave',
      name: 'Flutterwave',
      description: 'Cards, Mobile Money, Bank Transfer',
      icon: Smartphone,
      fees: '1.4% + ₦100',
      popular: false
    },
    {
      id: 'bank_transfer',
      name: 'Bank Transfer',
      description: 'Direct bank transfer',
      icon: Building2,
      fees: 'Free',
      popular: false
    }
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.customerName.trim()) {
      newErrors.customerName = 'Name is required';
    }

    if (!formData.customerEmail.trim()) {
      newErrors.customerEmail = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.customerEmail)) {
      newErrors.customerEmail = 'Please enter a valid email';
    }

    if (!formData.customerPhone.trim()) {
      newErrors.customerPhone = 'Phone number is required';
    }

    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const processPayment = async () => {
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setProcessing(true);

    try {
      const { data, error } = await supabase.functions.invoke('process-payment', {
        body: {
          amount,
          currency,
          orderId: `order-${Date.now()}`,
          orderDescription: `${serviceName} - ${serviceDescription}`,
          customerName: formData.customerName,
          customerEmail: formData.customerEmail,
          paymentGateway: formData.paymentMethod,
          metadata: {
            customerPhone: formData.customerPhone,
            serviceName,
            serviceDescription,
            savePaymentMethod: formData.savePaymentMethod
          }
        }
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data?.success) {
        toast.success('Payment initiated successfully');
        
        // Open payment page in new window
        if (data.redirectUrl) {
          window.open(data.redirectUrl, '_blank');
        }
        
        onSuccess?.(data.reference);
      } else {
        throw new Error(data?.message || 'Payment initiation failed');
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      const errorMessage = error.message || 'Payment processing failed';
      toast.error(errorMessage);
      onError?.(errorMessage);
    } finally {
      setProcessing(false);
    }
  };

  const calculateTotal = () => {
    const baseAmount = amount;
    let fees = 0;
    
    if (formData.paymentMethod === 'paystack') {
      fees = (baseAmount * 0.015) + 100;
    } else if (formData.paymentMethod === 'flutterwave') {
      fees = (baseAmount * 0.014) + 100;
    }
    
    return {
      subtotal: baseAmount,
      fees: Math.round(fees),
      total: Math.round(baseAmount + fees)
    };
  };

  const totals = calculateTotal();

  return (
    <Card className="w-full max-w-lg mx-auto shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-green-600" />
          Secure Payment
        </CardTitle>
        <CardDescription>
          Complete your payment for {serviceName}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Customer Information */}
        <div className="space-y-4">
          <h3 className="font-medium">Customer Information</h3>
          
          <div className="space-y-2">
            <Label htmlFor="customerName">Full Name *</Label>
            <Input
              id="customerName"
              value={formData.customerName}
              onChange={(e) => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
              className={errors.customerName ? 'border-red-500' : ''}
            />
            {errors.customerName && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.customerName}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="customerEmail">Email Address *</Label>
            <Input
              id="customerEmail"
              type="email"
              value={formData.customerEmail}
              onChange={(e) => setFormData(prev => ({ ...prev, customerEmail: e.target.value }))}
              className={errors.customerEmail ? 'border-red-500' : ''}
            />
            {errors.customerEmail && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.customerEmail}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="customerPhone">Phone Number *</Label>
            <Input
              id="customerPhone"
              type="tel"
              value={formData.customerPhone}
              onChange={(e) => setFormData(prev => ({ ...prev, customerPhone: e.target.value }))}
              className={errors.customerPhone ? 'border-red-500' : ''}
            />
            {errors.customerPhone && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.customerPhone}
              </p>
            )}
          </div>
        </div>

        {/* Payment Method */}
        <div className="space-y-4">
          <h3 className="font-medium">Payment Method</h3>
          
          <RadioGroup
            value={formData.paymentMethod}
            onValueChange={(value) => setFormData(prev => ({ ...prev, paymentMethod: value }))}
          >
            {paymentMethods.map((method) => (
              <div key={method.id} className="flex items-start space-x-3 space-y-0">
                <RadioGroupItem value={method.id} id={method.id} className="mt-1" />
                <div className="flex-1 grid gap-1.5 leading-none">
                  <Label
                    htmlFor={method.id}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <method.icon className="h-4 w-4" />
                    {method.name}
                    {method.popular && (
                      <Badge variant="secondary" className="text-xs">
                        <Zap className="h-3 w-3 mr-1" />
                        Popular
                      </Badge>
                    )}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {method.description} • Fees: {method.fees}
                  </p>
                </div>
              </div>
            ))}
          </RadioGroup>
        </div>

        {/* Order Summary */}
        <div className="p-4 bg-muted/30 rounded-lg space-y-2">
          <h3 className="font-medium">Order Summary</h3>
          
          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span>{currency} {totals.subtotal.toLocaleString()}</span>
          </div>
          
          {totals.fees > 0 && (
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Processing fees</span>
              <span>{currency} {totals.fees.toLocaleString()}</span>
            </div>
          )}
          
          <div className="flex justify-between font-medium pt-2 border-t border-border">
            <span>Total</span>
            <span>{currency} {totals.total.toLocaleString()}</span>
          </div>
        </div>

        {/* Terms and Preferences */}
        <div className="space-y-3">
          <div className="flex items-start space-x-2">
            <Checkbox
              id="agreeToTerms"
              checked={formData.agreeToTerms}
              onCheckedChange={(checked) => 
                setFormData(prev => ({ ...prev, agreeToTerms: checked as boolean }))
              }
              className={errors.agreeToTerms ? 'border-red-500' : ''}
            />
            <Label htmlFor="agreeToTerms" className="text-sm leading-5">
              I agree to the{' '}
              <a href="/terms" className="text-primary underline" target="_blank">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="/privacy" className="text-primary underline" target="_blank">
                Privacy Policy
              </a>
            </Label>
          </div>
          {errors.agreeToTerms && (
            <p className="text-sm text-red-600 flex items-center gap-1 ml-6">
              <AlertCircle className="h-3 w-3" />
              {errors.agreeToTerms}
            </p>
          )}

          <div className="flex items-center space-x-2">
            <Checkbox
              id="savePaymentMethod"
              checked={formData.savePaymentMethod}
              onCheckedChange={(checked) => 
                setFormData(prev => ({ ...prev, savePaymentMethod: checked as boolean }))
              }
            />
            <Label htmlFor="savePaymentMethod" className="text-sm">
              Save payment method for future purchases
            </Label>
          </div>
        </div>

        {/* Payment Button */}
        <Button
          onClick={processPayment}
          disabled={processing}
          className="w-full"
          size="lg"
        >
          {processing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              Processing...
            </>
          ) : (
            <>
              <Check className="h-4 w-4 mr-2" />
              Pay {currency} {totals.total.toLocaleString()}
            </>
          )}
        </Button>

        {/* Security Notice */}
        <div className="text-center text-xs text-muted-foreground">
          <Shield className="h-3 w-3 inline mr-1" />
          Your payment information is encrypted and secure
        </div>
      </CardContent>
    </Card>
  );
};

export default EnhancedPaymentForm;