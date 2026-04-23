
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { companySubscriptionService } from '@/services/companySubscriptionService';
import type { 
  CompanySubscription, 
  CompanySeatAssignment, 
  CompanyServiceEntitlement 
} from '@/services/companySubscriptionService';

export const useCompanySubscriptionHelpers = (
  subscription: CompanySubscription | null,
  seatAssignments: CompanySeatAssignment[],
  serviceEntitlements: CompanyServiceEntitlement[]
) => {
  const { user } = useAuth();

  const hasServiceAccess = async (serviceType: string): Promise<boolean> => {
    if (!user) return false;

    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('id', user.id)
      .single();

    if (!profile?.company_id) return false;

    return companySubscriptionService.checkServiceAccess(profile.company_id, serviceType);
  };

  const incrementUsage = async (serviceType: string, increment: number = 1): Promise<boolean> => {
    if (!user) return false;

    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('id', user.id)
      .single();

    if (!profile?.company_id) return false;

    return companySubscriptionService.incrementServiceUsage(profile.company_id, serviceType, increment);
  };

  const getAvailableSeats = (): number => {
    if (!subscription) return 0;
    return subscription.seats_purchased - subscription.seats_used;
  };

  const isUserAssigned = (userId: string): boolean => {
    return seatAssignments.some(assignment => 
      assignment.user_id === userId && assignment.is_active
    );
  };

  const getServiceQuota = (serviceType: string): { used: number; limit: number | null; unlimited: boolean } | null => {
    const entitlement = serviceEntitlements.find(e => e.service_type === serviceType);
    if (!entitlement) return null;

    return {
      used: entitlement.quota_used,
      limit: entitlement.quota_limit,
      unlimited: entitlement.is_unlimited
    };
  };

  return {
    hasServiceAccess,
    incrementUsage,
    getAvailableSeats,
    isUserAssigned,
    getServiceQuota
  };
};
