
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { 
  companySubscriptionService, 
  type CompanySubscription, 
  type CompanySubscriptionPlan,
  type CompanySeatAssignment,
  type CompanyServiceEntitlement 
} from '@/services/companySubscriptionService';

export const useCompanySubscriptionData = () => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<CompanySubscription | null>(null);
  const [plans, setPlans] = useState<CompanySubscriptionPlan[]>([]);
  const [seatAssignments, setSeatAssignments] = useState<CompanySeatAssignment[]>([]);
  const [serviceEntitlements, setServiceEntitlements] = useState<CompanyServiceEntitlement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCompanyData = async (companyId: string) => {
    try {
      setLoading(true);
      setError(null);

      const [
        companySubscription,
        subscriptionPlans,
        seats,
        entitlements
      ] = await Promise.all([
        companySubscriptionService.getCompanySubscription(companyId),
        companySubscriptionService.getCompanySubscriptionPlans(),
        companySubscriptionService.getSeatAssignments(companyId),
        companySubscriptionService.getServiceEntitlements(companyId)
      ]);

      setSubscription(companySubscription);
      setPlans(subscriptionPlans);
      setSeatAssignments(seats);
      setServiceEntitlements(entitlements);
    } catch (err) {
      console.error('Error loading company subscription data:', err);
      setError('Failed to load subscription data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initializeData = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('company_id')
          .eq('id', user.id)
          .single();

        if (profile?.company_id) {
          await loadCompanyData(profile.company_id);
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error('Error getting user profile:', err);
        setError('Failed to load user profile');
        setLoading(false);
      }
    };

    initializeData();
  }, [user]);

  const refreshData = async () => {
    if (!user) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('id', user.id)
      .single();

    if (profile?.company_id) {
      await loadCompanyData(profile.company_id);
    }
  };

  return {
    subscription,
    plans,
    seatAssignments,
    serviceEntitlements,
    loading,
    error,
    setSubscription,
    setSeatAssignments,
    refreshData
  };
};
