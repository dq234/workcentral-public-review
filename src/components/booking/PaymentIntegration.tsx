
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Loader2, CreditCard, Building2, Smartphone } from 'lucide-react';
import { processPayment, PaymentGatewayRequest } from '@/services/workspace/booking/paymentGatewayService';
import { UnifiedBookingRequest } from '@/types/booking';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

interface PaymentIntegrationProps {
  amount: number;
  bookingData: Partial<UnifiedBookingRequest>;
  onSuccess: () => void;
  onCancel: () => void;
}

export const PaymentIntegration: React.FC<PaymentIntegrationProps> = ({
  amount,
  bookingData,
  onSuccess,
  onCancel
}) => {
  const { t } = useTranslation();
  const [selectedGateway, setSelectedGateway] = useState<'paystack' | 'flutterwave' | 'stripe'>('paystack');
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePaymentSubmit = async () => {
    if (!bookingData.contact_info?.name || !bookingData.contact_info?.email) {
      toast.error('Contact information is required for payment');
      return;
    }

    setIsProcessing(true);

    try {
      const actualBookingId = (bookingData as any).bookingId || bookingData.service_id || 'temp-booking-' + Date.now();
      
      const paymentRequest: PaymentGatewayRequest = {
        bookingId: actualBookingId,
        amount,
        currency: 'NGN',
        customerName: bookingData.contact_info.name,
        customerEmail: bookingData.contact_info.email,
        gateway: selectedGateway,
        description: `Booking payment for ${bookingData.service_type}`
      };

      const result = await processPayment(paymentRequest);

      if (result.success && result.redirectUrl) {
        localStorage.setItem('pendingBookingPayment', JSON.stringify({
          reference: result.reference,
          gateway: selectedGateway,
          bookingId: actualBookingId,
          bookingData,
          amount
        }));
        window.location.href = result.redirectUrl;
      } else {
        toast.error(result.message || 'Payment initialization failed');
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Payment processing failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const gatewayOptions = [
    {
      value: 'paystack',
      label: 'Paystack',
      description: t('booking.pay_with_cards'),
      icon: <CreditCard className="h-5 w-5" />
    },
    {
      value: 'flutterwave',
      label: 'Flutterwave',
      description: t('booking.multiple_payment_options'),
      icon: <Smartphone className="h-5 w-5" />
    },
    {
      value: 'stripe',
      label: 'Stripe',
      description: t('booking.international_cards'),
      icon: <Building2 className="h-5 w-5" />
    }
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>{t('booking.payment')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Payment Summary */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">{t('booking.payment_summary')}</h3>
            <div className="flex justify-between items-center">
              <span>{t('booking.booking_amount')}:</span>
              <span className="font-bold text-lg">₦{amount.toLocaleString()}</span>
            </div>
          </div>

          {/* Gateway Selection */}
          <div>
            <Label className="text-base font-medium mb-3 block">{t('booking.select_payment_method')}</Label>
            <RadioGroup 
              value={selectedGateway} 
              onValueChange={(value) => setSelectedGateway(value as any)}
              className="space-y-3"
            >
              {gatewayOptions.map((option) => (
                <div key={option.value} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                  <RadioGroupItem value={option.value} id={option.value} />
                  <div className="flex items-center space-x-3 flex-1">
                    {option.icon}
                    <div>
                      <Label htmlFor={option.value} className="font-medium cursor-pointer">
                        {option.label}
                      </Label>
                      <p className="text-sm text-gray-600">{option.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button 
              variant="outline" 
              onClick={onCancel}
              disabled={isProcessing}
              className="flex-1"
            >
              {t('booking.cancel')}
            </Button>
            <Button 
              onClick={handlePaymentSubmit}
              disabled={isProcessing}
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('booking.processing')}
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4 mr-2" />
                  {t('booking.pay_amount', { amount: amount.toLocaleString() })}
                </>
              )}
            </Button>
          </div>

          {/* Security Notice */}
          <div className="text-xs text-gray-500 text-center pt-2">
            🔒 {t('booking.payment_secure')}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};