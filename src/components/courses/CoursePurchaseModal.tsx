import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, CreditCard, Building, Tag } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { coursePaymentService } from '@/services/coursePaymentService';
import { toast } from 'sonner';

interface CoursePurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: {
    id: string;
    title: string;
    price: number;
    instructor: {
      first_name: string;
      last_name: string;
    };
  };
}

export const CoursePurchaseModal: React.FC<CoursePurchaseModalProps> = ({
  isOpen,
  onClose,
  course
}) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'paystack' | 'flutterwave' | 'stripe'>('paystack');
  const [discountCode, setDiscountCode] = useState('');
  const [discountValidation, setDiscountValidation] = useState<any>(null);
  const [validatingDiscount, setValidatingDiscount] = useState(false);
  const [finalAmount, setFinalAmount] = useState(course.price);

  const validateDiscountCode = async () => {
    if (!discountCode.trim()) {
      setDiscountValidation(null);
      setFinalAmount(course.price);
      return;
    }

    setValidatingDiscount(true);
    try {
      const validation = await coursePaymentService.validateDiscountCode(
        discountCode,
        course.price,
        'courses'
      );

      setDiscountValidation(validation);
      if (validation.valid) {
        setFinalAmount(validation.final_amount || course.price);
        toast.success(validation.message);
      } else {
        toast.error(validation.message);
        setFinalAmount(course.price);
      }
    } catch (error) {
      toast.error('Failed to validate discount code');
      setDiscountValidation(null);
      setFinalAmount(course.price);
    } finally {
      setValidatingDiscount(false);
    }
  };

  const handlePurchase = async () => {
    if (!user) {
      toast.error('Please login to purchase this course');
      return;
    }

    setLoading(true);
    try {
      const result = await coursePaymentService.processCoursePayment({
        courseId: course.id,
        amount: course.price,
        customerName: `${user.user_metadata?.first_name || ''} ${user.user_metadata?.last_name || ''}`.trim(),
        customerEmail: user.email || '',
        paymentMethod,
        discountCode: discountValidation?.valid ? discountCode : undefined
      });

      if (result.success && result.redirectUrl) {
        // Redirect to payment gateway
        window.open(result.redirectUrl, '_blank');
        onClose();
        toast.success('Redirecting to payment...');
      } else {
        toast.error(result.message || 'Payment initiation failed');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to process payment');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle>Purchase Course</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Course Details */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg">{course.title}</h3>
              <p className="text-muted-foreground">
                by {course.instructor.first_name} {course.instructor.last_name}
              </p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Price:</span>
                <div className="text-right">
                  {discountValidation?.valid && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatCurrency(course.price)}
                    </span>
                  )}
                  <div className="text-lg font-bold text-primary">
                    {formatCurrency(finalAmount)}
                  </div>
                  {discountValidation?.valid && (
                    <span className="text-sm text-green-600">
                      Save {formatCurrency(discountValidation.discount_amount)}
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
              onClick={handlePurchase} 
              disabled={loading}
              className="flex-1"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                `Pay ${formatCurrency(finalAmount)}`
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};