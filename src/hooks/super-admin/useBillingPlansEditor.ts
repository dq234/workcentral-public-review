/**
 * Hook for managing billing plans in the super-admin control plane
 * CRUD operations with audit logging
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { logAdminAction, logFailedAdminAction } from '@/lib/audit/logAdminAction';
import { toast } from 'sonner';
import type { Json } from '@/integrations/supabase/types';

export interface BillingPlan {
  id: string;
  name: string;
  description: string | null;
  base_price: number;
  base_amount: number;
  billing_period: string;
  billing_interval: string;
  price_per_seat: number;
  seat_price: number;
  included_seats: number;
  max_seats: number | null;
  features: string[];
  entitlements: Record<string, unknown>;
  metering_rules: Record<string, unknown>;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CreatePlanInput {
  name: string;
  description?: string;
  base_price: number;
  billing_period: string;
  price_per_seat?: number;
  included_seats?: number;
  max_seats?: number;
  features?: string[];
  entitlements?: Record<string, unknown>;
  metering_rules?: Record<string, unknown>;
  sort_order?: number;
}

export interface UpdatePlanInput extends Partial<CreatePlanInput> {
  id: string;
  is_active?: boolean;
}

export function useBillingPlansEditor() {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Fetch all plans
  const {
    data: plans = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['billing-plans-editor'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('company_subscription_plans')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      return data as BillingPlan[];
    }
  });

  // Create plan mutation
  const createPlan = useMutation({
    mutationFn: async (input: CreatePlanInput) => {
      setIsCreating(true);
      try {
        const { data, error } = await supabase
          .from('company_subscription_plans')
          .insert([{
            name: input.name,
            description: input.description,
            base_price: input.base_price,
            base_amount: input.base_price,
            billing_period: input.billing_period,
            billing_interval: input.billing_period,
            price_per_seat: input.price_per_seat || 0,
            seat_price: input.price_per_seat || 0,
            included_seats: input.included_seats || 1,
            max_seats: input.max_seats,
            features: (input.features || []) as Json,
            entitlements: (input.entitlements || {}) as Json,
            metering_rules: (input.metering_rules || {}) as Json,
            sort_order: input.sort_order || 100,
            is_active: true
          }])
          .select()
          .single();

        if (error) throw error;

        // Log the action
        await logAdminAction({
          eventType: 'plan_created',
          metadata: {
            plan_id: data.id,
            plan_name: input.name,
            base_price: input.base_price,
            billing_period: input.billing_period
          }
        });

        return data;
      } catch (error) {
        await logFailedAdminAction(
          { eventType: 'plan_created', metadata: { input } },
          error instanceof Error ? error.message : 'Unknown error'
        );
        throw error;
      } finally {
        setIsCreating(false);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing-plans-editor'] });
      toast.success('Plan created successfully');
    },
    onError: (error) => {
      toast.error(`Failed to create plan: ${error.message}`);
    }
  });

  // Update plan mutation
  const updatePlan = useMutation({
    mutationFn: async (input: UpdatePlanInput) => {
      setIsUpdating(true);
      try {
        const updateData: Record<string, unknown> = {};
        
        if (input.name !== undefined) updateData.name = input.name;
        if (input.description !== undefined) updateData.description = input.description;
        if (input.base_price !== undefined) {
          updateData.base_price = input.base_price;
          updateData.base_amount = input.base_price;
        }
        if (input.billing_period !== undefined) {
          updateData.billing_period = input.billing_period;
          updateData.billing_interval = input.billing_period;
        }
        if (input.price_per_seat !== undefined) {
          updateData.price_per_seat = input.price_per_seat;
          updateData.seat_price = input.price_per_seat;
        }
        if (input.included_seats !== undefined) updateData.included_seats = input.included_seats;
        if (input.max_seats !== undefined) updateData.max_seats = input.max_seats;
        if (input.features !== undefined) updateData.features = input.features;
        if (input.entitlements !== undefined) updateData.entitlements = input.entitlements;
        if (input.metering_rules !== undefined) updateData.metering_rules = input.metering_rules;
        if (input.is_active !== undefined) updateData.is_active = input.is_active;
        if (input.sort_order !== undefined) updateData.sort_order = input.sort_order;

        const { data, error } = await supabase
          .from('company_subscription_plans')
          .update(updateData)
          .eq('id', input.id)
          .select()
          .single();

        if (error) throw error;

        // Log the action
        await logAdminAction({
          eventType: 'plan_updated',
          metadata: {
            plan_id: input.id,
            changes: updateData
          }
        });

        return data;
      } catch (error) {
        await logFailedAdminAction(
          { eventType: 'plan_updated', metadata: { input } },
          error instanceof Error ? error.message : 'Unknown error'
        );
        throw error;
      } finally {
        setIsUpdating(false);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing-plans-editor'] });
      toast.success('Plan updated successfully');
    },
    onError: (error) => {
      toast.error(`Failed to update plan: ${error.message}`);
    }
  });

  // Toggle plan active status
  const togglePlanActive = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const { data, error } = await supabase
        .from('company_subscription_plans')
        .update({ is_active: isActive })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await logAdminAction({
        eventType: isActive ? 'plan_activated' : 'plan_deactivated',
        metadata: { plan_id: id, new_status: isActive }
      });

      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['billing-plans-editor'] });
      toast.success(`Plan ${variables.isActive ? 'activated' : 'deactivated'}`);
    },
    onError: (error) => {
      toast.error(`Failed to toggle plan: ${error.message}`);
    }
  });

  return {
    plans,
    isLoading,
    error,
    refetch,
    isCreating,
    isUpdating,
    createPlan: createPlan.mutate,
    updatePlan: updatePlan.mutate,
    togglePlanActive: togglePlanActive.mutate
  };
}
