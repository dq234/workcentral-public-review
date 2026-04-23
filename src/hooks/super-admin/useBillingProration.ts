/**
 * Hook for managing proration in the super-admin control plane
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { logAdminAction, logFailedAdminAction } from '@/lib/audit/logAdminAction';
import { calculateProration, ProrationResult, ProrationInput } from '@/lib/billing/proration';
import { toast } from 'sonner';
import type { Json } from '@/integrations/supabase/types';

export interface ProrationEvent {
  id: string;
  company_id: string | null;
  subscription_id: string | null;
  from_plan_id: string | null;
  to_plan_id: string | null;
  effective_at: string;
  period_start: string | null;
  period_end: string | null;
  proration_amount: number;
  currency: string;
  direction: 'charge' | 'credit';
  reason: string | null;
  created_by: string | null;
  created_at: string;
  metadata: Record<string, unknown>;
}

export interface ApplyProrationInput {
  company_id: string;
  subscription_id: string;
  from_plan_id: string;
  to_plan_id: string;
  period_start: Date;
  period_end: Date;
  effective_at?: Date;
  reason?: string;
}

export function useBillingProration() {
  const queryClient = useQueryClient();
  const [previewResult, setPreviewResult] = useState<ProrationResult | null>(null);

  // Fetch proration history
  const {
    data: prorationEvents = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['billing-proration-events'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('billing_proration_events')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      return data as ProrationEvent[];
    }
  });

  // Preview proration (client-side calculation)
  const previewProration = async (
    fromPlanId: string,
    toPlanId: string,
    periodStart: Date,
    periodEnd: Date,
    effectiveDate: Date = new Date()
  ): Promise<ProrationResult | null> => {
    try {
      // Fetch plan details
      const { data: plans, error } = await supabase
        .from('company_subscription_plans')
        .select('id, base_price, base_amount, price_per_seat, seat_price')
        .in('id', [fromPlanId, toPlanId]);

      if (error || !plans || plans.length !== 2) {
        toast.error('Failed to fetch plan details');
        return null;
      }

      const fromPlan = plans.find(p => p.id === fromPlanId);
      const toPlan = plans.find(p => p.id === toPlanId);

      if (!fromPlan || !toPlan) {
        toast.error('Plan not found');
        return null;
      }

      const input: ProrationInput = {
        oldPlanAmount: fromPlan.base_price || fromPlan.base_amount || 0,
        newPlanAmount: toPlan.base_price || toPlan.base_amount || 0,
        periodStart,
        periodEnd,
        effectiveDate,
        seatPrice: fromPlan.price_per_seat || fromPlan.seat_price || 0,
        currency: 'NGN'
      };

      const result = calculateProration(input);
      setPreviewResult(result);
      return result;

    } catch (err) {
      console.error('Error calculating proration:', err);
      toast.error('Failed to calculate proration');
      return null;
    }
  };

  // Apply proration
  const applyProration = useMutation({
    mutationFn: async (input: ApplyProrationInput) => {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        // Calculate proration amount
        const { data: plans, error: planError } = await supabase
          .from('company_subscription_plans')
          .select('id, base_price, base_amount, price_per_seat, seat_price')
          .in('id', [input.from_plan_id, input.to_plan_id]);

        if (planError || !plans) throw new Error('Failed to fetch plans');

        const fromPlan = plans.find(p => p.id === input.from_plan_id);
        const toPlan = plans.find(p => p.id === input.to_plan_id);

        if (!fromPlan || !toPlan) throw new Error('Plan not found');

        const effectiveDate = input.effective_at || new Date();

        const prorationResult = calculateProration({
          oldPlanAmount: fromPlan.base_price || fromPlan.base_amount || 0,
          newPlanAmount: toPlan.base_price || toPlan.base_amount || 0,
          periodStart: input.period_start,
          periodEnd: input.period_end,
          effectiveDate,
          currency: 'NGN'
        });

        // Insert proration event
        const { data: prorationEvent, error: insertError } = await supabase
          .from('billing_proration_events')
          .insert([{
            company_id: input.company_id,
            subscription_id: input.subscription_id,
            from_plan_id: input.from_plan_id,
            to_plan_id: input.to_plan_id,
            effective_at: effectiveDate.toISOString(),
            period_start: input.period_start.toISOString(),
            period_end: input.period_end.toISOString(),
            proration_amount: prorationResult.amount,
            currency: prorationResult.currency,
            direction: prorationResult.direction,
            reason: input.reason,
            created_by: user?.id,
            metadata: JSON.parse(JSON.stringify({
              breakdown: prorationResult.breakdown
            })) as Json
          }])
          .select()
          .single();

        if (insertError) throw insertError;

        // Also create a billing adjustment record if table exists
        try {
          await supabase.from('billing_adjustments').insert([{
            subscription_id: input.subscription_id,
            adjustment_type: 'proration' as const,
            amount: prorationResult.direction === 'credit' ? -prorationResult.amount : prorationResult.amount,
            description: input.reason || `Plan change proration: ${prorationResult.direction}`,
            created_by: user?.id
          }]);
        } catch {
          // billing_adjustments table may not exist, that's ok
          console.log('billing_adjustments insert skipped');
        }

        await logAdminAction({
          eventType: 'proration_applied',
          companyId: input.company_id,
          subscriptionId: input.subscription_id,
          amount: prorationResult.amount,
          metadata: {
            proration_event_id: prorationEvent.id,
            from_plan_id: input.from_plan_id,
            to_plan_id: input.to_plan_id,
            direction: prorationResult.direction,
            breakdown: prorationResult.breakdown
          }
        });

        return prorationEvent;

      } catch (error) {
        await logFailedAdminAction(
          { 
            eventType: 'proration_applied', 
            companyId: input.company_id,
            subscriptionId: input.subscription_id,
            metadata: { input } 
          },
          error instanceof Error ? error.message : 'Unknown error'
        );
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing-proration-events'] });
      setPreviewResult(null);
      toast.success('Proration applied successfully');
    },
    onError: (error) => {
      toast.error(`Failed to apply proration: ${error.message}`);
    }
  });

  return {
    prorationEvents,
    isLoading,
    error,
    refetch,
    previewResult,
    previewProration,
    applyProration: applyProration.mutate,
    isApplying: applyProration.isPending,
    clearPreview: () => setPreviewResult(null)
  };
}
