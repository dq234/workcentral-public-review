/**
 * Coworking Membership & Entitlements Hooks
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { 
  CoworkingMembershipTier, 
  CoworkingMembership, 
  CoworkingEntitlement,
  HelpdeskSupport 
} from '@/types/coworking';

// Fetch all active membership tiers
export const useCoworkingMembershipTiers = () => {
  return useQuery({
    queryKey: ['coworking', 'membership-tiers'],
    queryFn: async (): Promise<CoworkingMembershipTier[]> => {
      const { data, error } = await supabase
        .from('coworking_membership_tiers')
        .select('*')
        .eq('is_active', true)
        .order('display_order');

      if (error) throw error;
      return (data || []) as CoworkingMembershipTier[];
    },
    staleTime: 1000 * 60 * 30, // 30 minutes - tiers rarely change
  });
};

// Fetch user's active membership
export const useUserCoworkingMembership = (userId?: string) => {
  return useQuery({
    queryKey: ['coworking', 'user-membership', userId],
    queryFn: async (): Promise<CoworkingMembership | null> => {
      if (!userId) return null;

      const { data, error } = await supabase
        .from('coworking_memberships')
        .select(`
          *,
          location:workspace_locations(*),
          membership_tier:coworking_membership_tiers(*)
        `)
        .eq('user_id', userId)
        .in('status', ['active', 'pending', 'past_due'])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      return data as CoworkingMembership | null;
    },
    enabled: !!userId,
  });
};

// Fetch user's active entitlements
export const useUserCoworkingEntitlements = (userId?: string) => {
  return useQuery({
    queryKey: ['coworking', 'user-entitlements', userId],
    queryFn: async (): Promise<CoworkingEntitlement[]> => {
      if (!userId) return [];

      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from('coworking_entitlements')
        .select(`
          *,
          location:workspace_locations(*)
        `)
        .eq('user_id', userId)
        .eq('is_active', true)
        .lte('valid_from', now)
        .gte('valid_until', now);

      if (error) throw error;
      return (data || []) as CoworkingEntitlement[];
    },
    enabled: !!userId,
  });
};

// Entitlement checker utilities
export interface EntitlementCheckResult {
  hasAccess: boolean;
  reason?: string;
  entitlement?: CoworkingEntitlement;
}

export const checkLocationAccess = (
  entitlements: CoworkingEntitlement[],
  locationId: string
): EntitlementCheckResult => {
  const entitlement = entitlements.find(e => 
    e.location_id === locationId && 
    e.is_active && 
    e.desk_access
  );

  if (!entitlement) {
    return { hasAccess: false, reason: 'No active access for this location' };
  }

  return { hasAccess: true, entitlement };
};

export const checkPremiumAreaAccess = (
  entitlements: CoworkingEntitlement[],
  locationId: string
): EntitlementCheckResult => {
  const entitlement = entitlements.find(e => 
    e.location_id === locationId && 
    e.is_active && 
    e.premium_area_access
  );

  if (!entitlement) {
    return { hasAccess: false, reason: 'Premium area access not included' };
  }

  return { hasAccess: true, entitlement };
};

export const checkExtendedHoursAccess = (
  entitlements: CoworkingEntitlement[],
  locationId: string
): EntitlementCheckResult => {
  const entitlement = entitlements.find(e => 
    e.location_id === locationId && 
    e.is_active && 
    e.extended_hours_access
  );

  if (!entitlement) {
    return { hasAccess: false, reason: 'Extended hours access not included' };
  }

  return { hasAccess: true, entitlement };
};

export const checkWeekendAccess = (
  entitlements: CoworkingEntitlement[],
  locationId: string
): EntitlementCheckResult => {
  const entitlement = entitlements.find(e => 
    e.location_id === locationId && 
    e.is_active && 
    e.weekend_access
  );

  if (!entitlement) {
    return { hasAccess: false, reason: 'Weekend access not included' };
  }

  return { hasAccess: true, entitlement };
};

// Get aggregated entitlements across all locations
export const getAggregatedEntitlements = (entitlements: CoworkingEntitlement[]) => {
  const activeEntitlements = entitlements.filter(e => e.is_active);
  
  return {
    hasAnyAccess: activeEntitlements.length > 0,
    totalMeetingRoomHours: activeEntitlements.reduce((sum, e) => sum + (e.monthly_meeting_room_hours || 0), 0),
    totalPrintingCredits: activeEntitlements.reduce((sum, e) => sum + (e.printing_credits || 0), 0),
    totalEventCredits: activeEntitlements.reduce((sum, e) => sum + (e.event_credits || 0), 0),
    hasRefreshments: activeEntitlements.some(e => e.refreshment_included),
    hasPremiumArea: activeEntitlements.some(e => e.premium_area_access),
    hasExtendedHours: activeEntitlements.some(e => e.extended_hours_access),
    hasWeekendAccess: activeEntitlements.some(e => e.weekend_access),
    hasCommunityProfile: activeEntitlements.some(e => e.community_profile_enabled),
    hasPartnerPerks: activeEntitlements.some(e => e.partner_perks_access),
    supportLevel: activeEntitlements.some(e => e.helpdesk_support === 'premium') ? 'premium' : 'standard' as HelpdeskSupport,
    locationIds: [...new Set(activeEntitlements.map(e => e.location_id))],
  };
};

// Create entitlements from membership tier defaults
export const createEntitlementsFromTier = (
  tier: CoworkingMembershipTier,
  userId: string,
  membershipId: string,
  locationId: string,
  validFrom: Date,
  validUntil: Date
): Omit<CoworkingEntitlement, 'id' | 'created_at' | 'updated_at' | 'location'> => {
  return {
    user_id: userId,
    source_type: 'membership',
    source_id: membershipId,
    location_id: locationId,
    valid_from: validFrom.toISOString(),
    valid_until: validUntil.toISOString(),
    
    desk_access: tier.default_desk_access,
    business_hours_access: tier.default_business_hours_access,
    extended_hours_access: tier.default_extended_hours_access,
    weekend_access: tier.default_weekend_access,
    
    helpdesk_support: tier.default_helpdesk_support as HelpdeskSupport,
    refreshment_included: tier.default_refreshment_included,
    premium_area_access: tier.default_premium_area_access,
    
    monthly_meeting_room_hours: tier.default_monthly_meeting_room_hours,
    printing_credits: tier.default_printing_credits,
    event_credits: tier.default_event_credits,
    
    community_profile_enabled: tier.default_community_profile_enabled,
    member_directory_visibility: tier.default_member_directory_visibility,
    community_events_access: tier.default_community_events_access,
    partner_perks_access: tier.default_partner_perks_access,
    
    is_active: true,
  };
};
