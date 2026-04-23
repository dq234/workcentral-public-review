import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Tag, X, Check } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface CouponValidationResult {
  valid: boolean;
  reason: string;
  discount_amount?: number;
  discount_type?: 'percent' | 'fixed';
  discount_value?: number;
  code?: string;
  normalized_code?: string;
  coupon_id?: string;
}

interface CouponCodeInputProps {
  email: string;
  serviceCategory: string;
  resourceId: string;
  subtotal: number;
  appliedCoupon: CouponValidationResult | null;
  onCouponApplied: (result: CouponValidationResult | null) => void;
}

export const CouponCodeInput: React.FC<CouponCodeInputProps> = ({
  email,
  serviceCategory,
  resourceId,
  subtotal,
  appliedCoupon,
  onCouponApplied
}) => {
  const [couponCode, setCouponCode] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setError('Please enter a coupon code');
      return;
    }

    if (!email) {
      setError('Please enter your email first');
      return;
    }

    setIsValidating(true);
    setError(null);

    try {
      const code = couponCode.trim().toUpperCase();

      // Validate directly against billing_coupons table
      const { data: coupon, error: fetchError } = await supabase
        .from('billing_coupons')
        .select('*')
        .eq('code', code)
        .eq('is_active', true)
        .single();

      if (fetchError || !coupon) {
        setError('Invalid or expired coupon code');
        return;
      }

      // Check max redemptions
      if (coupon.max_redemptions && coupon.redeemed_count >= coupon.max_redemptions) {
        setError('This coupon has been fully redeemed');
        return;
      }

      // Check validity dates
      const now = new Date();
      if (coupon.valid_from && new Date(coupon.valid_from) > now) {
        setError('This coupon is not yet active');
        return;
      }
      if (coupon.valid_until && new Date(coupon.valid_until) < now) {
        setError('This coupon has expired');
        return;
      }

      // Check service_types filter (if column exists and is populated)
      const serviceTypes = (coupon as any).service_types as string[] | null;
      if (serviceTypes && serviceTypes.length > 0 && !serviceTypes.includes(serviceCategory)) {
        setError(`This coupon is not valid for ${serviceCategory.replace('-', ' ')} bookings`);
        return;
      }

      // Check minimum order amount
      const minAmount = (coupon as any).min_order_amount as number | null;
      if (minAmount && minAmount > 0 && subtotal < minAmount) {
        setError(`Minimum spend of ₦${minAmount.toLocaleString()} required for this coupon`);
        return;
      }

      // Calculate discount
      let discountAmount: number;
      if (coupon.discount_type === 'percent') {
        discountAmount = Math.round(subtotal * (coupon.discount_value / 100));
      } else {
        discountAmount = Math.min(coupon.discount_value, subtotal);
      }

      const result: CouponValidationResult = {
        valid: true,
        reason: 'Coupon applied successfully',
        discount_amount: discountAmount,
        discount_type: coupon.discount_type as 'percent' | 'fixed',
        discount_value: coupon.discount_value,
        code: code,
        normalized_code: code,
        coupon_id: coupon.id,
      };

      onCouponApplied(result);
      toast.success(`Coupon applied! You save ₦${discountAmount.toLocaleString()}`);
      setCouponCode('');
    } catch (err) {
      console.error('Coupon validation error:', err);
      setError('Failed to validate coupon. Please try again.');
    } finally {
      setIsValidating(false);
    }
  };

  const handleRemoveCoupon = () => {
    onCouponApplied(null);
    toast.info('Coupon removed');
  };

  if (appliedCoupon) {
    return (
      <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-center gap-2">
          <Check className="h-4 w-4 text-green-600" />
          <span className="font-medium text-green-800">
            {appliedCoupon.normalized_code}
          </span>
          <Badge variant="secondary" className="bg-green-100 text-green-700">
            -₦{appliedCoupon.discount_amount?.toLocaleString()}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleRemoveCoupon}
          className="text-green-700 hover:text-green-900 hover:bg-green-100"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Enter coupon code"
            value={couponCode}
            onChange={(e) => {
              setCouponCode(e.target.value.toUpperCase());
              setError(null);
            }}
            className="pl-10 uppercase"
            disabled={isValidating}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleApplyCoupon();
              }
            }}
          />
        </div>
        <Button
          variant="outline"
          onClick={handleApplyCoupon}
          disabled={isValidating || !couponCode.trim()}
        >
          {isValidating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            'Apply'
          )}
        </Button>
      </div>
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
};
