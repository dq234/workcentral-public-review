/**
 * Desk Availability Hook - mirrors useSuiteAvailability for offices
 */
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface DeskAvailability {
  desk_id: string;
  desk_number: string;
  desk_name: string | null;
  location_id: string;
  monthly_rate: number;
  is_occupied: boolean;
  available_from: string;
  renewal_deadline: string | null;
  lease_end_date: string | null;
  can_place_hold: boolean;
  has_active_hold: boolean;
  hold_expires_at: string | null;
  hold_window_start: string | null;
  hold_window_end: string | null;
  current_lease_status: string | null;
  policy: {
    renewal_notice_days: number;
    min_lease_term_months: number;
    max_hold_duration_hours: number;
    deposit_amount: number;
    hold_requires_deposit: boolean;
  } | null;
  error?: string;
}

export interface MembershipAvailability {
  membership_id: string;
  tier_name: string | null;
  tier_code: string | null;
  status: string;
  current_period_start: string | null;
  current_period_end: string | null;
  renewal_deadline: string | null;
  auto_renew: boolean;
  days_until_end: number | null;
  days_until_renewal_deadline: number | null;
  latest_intent: {
    intent_type: string;
    submitted_at: string;
    new_tier_id: string | null;
    reason: string | null;
  } | null;
  is_expiring_soon: boolean;
  is_past_renewal_deadline: boolean;
  error?: string;
}

export interface RenewalIntentResponse {
  success: boolean;
  intent_id?: string;
  message?: string;
  error?: string;
}

export const useDeskAvailability = (deskId?: string) => {
  return useQuery({
    queryKey: ['coworking', 'desk-availability', deskId],
    queryFn: async (): Promise<DeskAvailability | null> => {
      if (!deskId) return null;

      const { data, error } = await supabase.rpc('get_desk_availability', {
        p_desk_id: deskId
      });

      if (error) throw error;
      return data as unknown as DeskAvailability;
    },
    enabled: !!deskId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useMembershipAvailability = (membershipId?: string) => {
  return useQuery({
    queryKey: ['coworking', 'membership-availability', membershipId],
    queryFn: async (): Promise<MembershipAvailability | null> => {
      if (!membershipId) return null;

      const { data, error } = await supabase.rpc('get_membership_availability', {
        p_membership_id: membershipId
      });

      if (error) throw error;
      return data as unknown as MembershipAvailability;
    },
    enabled: !!membershipId,
    staleTime: 1000 * 60 * 5,
  });
};
