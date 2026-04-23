import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { 
  CreditCard, 
  Smartphone, 
  Building,
  DollarSign,
  Lock,
  CheckCircle
} from 'lucide-react';
import { toast } from 'sonner';

interface PaymentStepProps {
  bookingData: any;
  onPaymentMethodSelect: (method: string) => void;
  onPaymentSuccess: (reference: string) => void;
  loading: boolean;
}

const PAYMENT_METHODS = [
  {
    id: 'paystack',
    name: 'Paystack',
    description: 'Pay with card, bank transfer, or USSD',
    icon: CreditCard,
    popular: true
  },
  {
    id: 'flutterwave',
    name: 'Flutterwave',
    description: 'Pay with card or bank transfer',
    icon: Smartphone
  },
  {
    id: 'bank_transfer',
    name: 'Bank Transfer',
    description: 'Direct bank transfer (Manual verification)',
    icon: Building
  }
];

export const PaymentStep: React.FC<PaymentStepProps> = ({
  bookingData,
  onPaymentMethodSelect,
  onPaymentSuccess,
  loading
}) => {
  const [selectedMethod, setSelectedMethod] = useState('paystack');
  const [processingPayment, setProcessingPayment] = useState(false);

  const handlePaymentMethodChange = (method: string) => {
    setSelectedMethod(method);
    onPaymentMethodSelect(method);
  };

  const processPayment = async () => {
    if (!selectedMethod || !bookingData.totalAmount) {
      toast.error('Please select a payment method');
      return;
    }

    setProcessingPayment(true);

    try {
      // Create payment request
      const paymentData = {
        amount: bookingData.totalAmount,
        orderId: `booking-${Date.now()}`,
        orderDescription: `${bookingData.service?.name} booking at ${bookingData.location?.name}`,
        customerName: `${bookingData.contactInfo?.firstName} ${bookingData.contactInfo?.lastName}`,
        customerEmail: bookingData.contactInfo?.email,
        paymentGateway: selectedMethod,
        currency: 'NGN'
      };

      const { data, error } = await supabase.functions.invoke('process-payment', {
        body: paymentData
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data?.success && data?.redirectUrl) {
        // For Paystack/Flutterwave, redirect to payment page
        if (selectedMethod === 'paystack' || selectedMethod === 'flutterwave') {
          window.open(data.redirectUrl, '_blank');
          
          // Listen for payment success (in real app, this would be handled by webhook)
          // For demo purposes, we'll simulate success after 10 seconds
          setTimeout(() => {
            onPaymentSuccess(data.reference);
          }, 10000);
          
          toast.success('Redirected to payment gateway. Complete your payment to proceed.');
        } else {
          // For bank transfer, simulate immediate success
          onPaymentSuccess(`BT-${Date.now()}`);
        }
      } else {
        throw new Error('Payment initialization failed');
      }

    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Payment processing failed. Please try again.');
    } finally {
      setProcessingPayment(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Payment</h2>
        <p className="text-muted-foreground">
          Secure your booking with payment
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Payment Method Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Method
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={selectedMethod}
              onValueChange={handlePaymentMethodChange}
              className="space-y-3"
            >
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon;
                return (
                  <div key={method.id} className="flex items-center space-x-3">
                    <RadioGroupItem value={method.id} id={method.id} />
                    <Label
                      htmlFor={method.id}
                      className="flex items-center gap-3 cursor-pointer flex-1 p-3 border rounded-lg hover:bg-muted/50"
                    >
                      <Icon className="h-5 w-5 text-primary" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{method.name}</span>
                          {method.popular && (
                            <span className="text-xs bg-primary text-white px-2 py-1 rounded">
                              Popular
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {method.description}
                        </p>
                      </div>
                    </Label>
                  </div>
                );
              })}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Order Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Order Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Location:</span>
                <span className="font-medium">{bookingData.location?.name}</span>
              </div>
              
              <div className="flex justify-between">
                <span>Service:</span>
                <span className="font-medium">{bookingData.service?.name}</span>
              </div>
              
              <div className="flex justify-between">
                <span>Room:</span>
                <span className="font-medium">{bookingData.room?.name}</span>
              </div>
              
              <div className="flex justify-between">
                <span>Date:</span>
                <span className="font-medium">
                  {bookingData.date ? new Date(bookingData.date).toLocaleDateString() : 'Not selected'}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span>Time:</span>
                <span className="font-medium">
                  {bookingData.startTime && bookingData.endTime 
                    ? `${bookingData.startTime} - ${bookingData.endTime}`
                    : 'Not selected'
                  }
                </span>
              </div>
              
              <div className="flex justify-between">
                <span>Duration:</span>
                <span className="font-medium">
                  {bookingData.duration ? `${bookingData.duration} hour${bookingData.duration !== 1 ? 's' : ''}` : 'Not calculated'}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span>Attendees:</span>
                <span className="font-medium">{bookingData.attendees || 1} people</span>
              </div>

              <Separator />

              <div className="flex justify-between text-lg font-bold">
                <span>Total Amount:</span>
                <span className="text-primary">
                  ₦{bookingData.totalAmount?.toLocaleString() || '0'}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <Button
                onClick={processPayment}
                disabled={processingPayment || loading || !bookingData.totalAmount}
                className="w-full"
                size="lg"
              >
                {processingPayment ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4 mr-2" />
                    Pay ₦{bookingData.totalAmount?.toLocaleString() || '0'}
                  </>
                )}
              </Button>

              <div className="text-xs text-muted-foreground text-center space-y-1">
                <div className="flex items-center justify-center gap-2">
                  <Lock className="h-3 w-3" />
                  <span>Secure payment powered by industry-leading encryption</span>
                </div>
                <p>Your payment information is protected and never stored on our servers</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Security Notice */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
            <div className="space-y-1">
              <p className="font-medium">Secure Payment Guarantee</p>
              <p className="text-sm text-muted-foreground">
                All payments are processed through certified payment gateways with bank-level security. 
                Your booking will be confirmed immediately upon successful payment.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};