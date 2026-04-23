/**
 * Hook for managing billing coupons in the super-admin control plane
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { logAdminAction, logFailedAdminAction } from '@/lib/audit/logAdminAction';
import { toast } from 'sonner';

export interface BillingCoupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  currency: string;
  max_redemptions: number | null;
  redeemed_count: number;
  valid_from: string | null;
  valid_until: string | null;
  is_active: boolean;
  applies_to: {
    plan_ids?: string[];
    service_keys?: string[];
    tenant_ids?: string[];
  };
  created_at: string;
  updated_at: string;
}

export interface CouponRedemption {
  id: string;
  coupon_id: string;
  company_id: string | null;
  subscription_id: string | null;
  invoice_id: string | null;
  redeemed_by: string | null;
  redeemed_at: string;
  amount_applied: number;
  currency: string;
  metadata: Record<string, unknown>;
}

export interface CreateCouponInput {
  code: string;
  description?: string;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  max_redemptions?: number;
  valid_from?: string;
  valid_until?: string;
  applies_to?: {
    plan_ids?: string[];
    service_keys?: string[];
    tenant_ids?: string[];
  };
}

export interface ApplyCouponInput {
  coupon_id: string;
  company_id: string;
  subscription_id?: string;
  invoice_id?: string;
  amount_applied: number;
}

export function useBillingCoupons() {
  const queryClient = useQueryClient();

  // Fetch all coupons
  const {
    data: coupons = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['billing-coupons'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('billing_coupons')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as BillingCoupon[];
    }
  });

  // Fetch coupon redemptions
  const {
    data: redemptions = [],
    isLoading: redemptionsLoading
  } = useQuery({
    queryKey: ['coupon-redemptions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('billing_coupon_redemptions')
        .select('*')
        .order('redeemed_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      return data as CouponRedemption[];
    }
  });

  // Create coupon
  const createCoupon = useMutation({
    mutationFn: async (input: CreateCouponInput) => {
      try {
        const { data, error } = await supabase
          .from('billing_coupons')
          .insert({
            code: input.code.toUpperCase(),
            description: input.description,
            discount_type: input.discount_type,
            discount_value: input.discount_value,
            currency: 'NGN',
            max_redemptions: input.max_redemptions,
            valid_from: input.valid_from,
            valid_until: input.valid_until,
            applies_to: input.applies_to || {},
            is_active: true
          })
          .select()
          .single();

        if (error) throw error;

        await logAdminAction({
          eventType: 'coupon_created',
          metadata: {
            coupon_id: data.id,
            coupon_code: input.code,
            discount_type: input.discount_type,
            discount_value: input.discount_value
          }
        });

        return data;
      } catch (error) {
        await logFailedAdminAction(
          { eventType: 'coupon_created', metadata: { input } },
          error instanceof Error ? error.message : 'Unknown error'
        );
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing-coupons'] });
      toast.success('Coupon created successfully');
    },
    onError: (error) => {
      toast.error(`Failed to create coupon: ${error.message}`);
    }
  });

  // Apply coupon to subscription/invoice
  const applyCoupon = useMutation({
    mutationFn: async (input: ApplyCouponInput) => {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        // Create redemption record
        const { data: redemption, error: redemptionError } = await supabase
          .from('billing_coupon_redemptions')
          .insert({
            coupon_id: input.coupon_id,
            company_id: input.company_id,
            subscription_id: input.subscription_id,
            invoice_id: input.invoice_id,
            redeemed_by: user?.id,
            amount_applied: input.amount_applied,
            currency: 'NGN'
          })
          .select()
          .single();

        if (redemptionError) throw redemptionError;

        // Increment redeemed_count on coupon (manual update since RPC may not exist)
        const coupon = coupons.find(c => c.id === input.coupon_id);
        if (coupon) {
          await supabase
            .from('billing_coupons')
            .update({ redeemed_count: (coupon.redeemed_count || 0) + 1 })
            .eq('id', input.coupon_id);
        }

        await logAdminAction({
          eventType: 'coupon_applied',
          companyId: input.company_id,
          subscriptionId: input.subscription_id,
          invoiceId: input.invoice_id,
          amount: input.amount_applied,
          metadata: {
            coupon_id: input.coupon_id,
            redemption_id: redemption.id
          }
        });

        return redemption;
      } catch (error) {
        await logFailedAdminAction(
          { eventType: 'coupon_applied', companyId: input.company_id, metadata: { input } },
          error instanceof Error ? error.message : 'Unknown error'
        );
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing-coupons'] });
      queryClient.invalidateQueries({ queryKey: ['coupon-redemptions'] });
      toast.success('Coupon applied successfully');
    },
    onError: (error) => {
      toast.error(`Failed to apply coupon: ${error.message}`);
    }
  });

  // Toggle coupon active status
  const toggleCouponActive = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const { data, error } = await supabase
        .from('billing_coupons')
        .update({ is_active: isActive })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await logAdminAction({
        eventType: isActive ? 'coupon_updated' : 'coupon_deactivated',
        metadata: { coupon_id: id, new_status: isActive }
      });

      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['billing-coupons'] });
      toast.success(`Coupon ${variables.isActive ? 'activated' : 'deactivated'}`);
    },
    onError: (error) => {
      toast.error(`Failed to toggle coupon: ${error.message}`);
    }
  });

  // Validate coupon code
  const validateCoupon = async (code: string): Promise<BillingCoupon | null> => {
    const { data, error } = await supabase
      .from('billing_coupons')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('is_active', true)
      .single();

    if (error || !data) return null;

    const coupon = data as BillingCoupon;

    // Check max redemptions
    if (coupon.max_redemptions && coupon.redeemed_count >= coupon.max_redemptions) {
      return null;
    }

    // Check validity dates
    const now = new Date();
    if (coupon.valid_from && new Date(coupon.valid_from) > now) {
      return null;
    }
    if (coupon.valid_until && new Date(coupon.valid_until) < now) {
      return null;
    }

    return coupon;
  };

  return {
    coupons,
    redemptions,
    isLoading,
    redemptionsLoading,
    error,
    refetch,
    createCoupon: createCoupon.mutate,
    applyCoupon: applyCoupon.mutate,
    toggleCouponActive: toggleCouponActive.mutate,
    validateCoupon,
    isCreating: createCoupon.isPending,
    isApplying: applyCoupon.isPending
  };
}
