
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { companySubscriptionService } from '@/services/companySubscriptionService';

export const useCompanySubscriptionActions = (refreshData: () => Promise<void>) => {
  const { user } = useAuth();

  const createSubscription = async (
    planId: string, 
    seatsPurchased: number, 
    paymentData?: any
  ) => {
    if (!user) return { success: false, error: 'User not authenticated' };

    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('id', user.id)
      .single();

    if (!profile?.company_id) {
      return { success: false, error: 'No company found' };
    }

    const result = await companySubscriptionService.createCompanySubscription(
      profile.company_id, 
      planId, 
      seatsPurchased, 
      paymentData
    );

    if (result.success) {
      await refreshData();
    }

    return result;
  };

  const assignSeat = async (userId: string) => {
    if (!user) return { success: false, error: 'User not authenticated' };

    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('id', user.id)
      .single();

    if (!profile?.company_id) {
      return { success: false, error: 'No company found' };
    }

    // Get active subscription
    const subscription = await companySubscriptionService.getCompanySubscription(profile.company_id);
    if (!subscription) {
      return { success: false, error: 'No active subscription' };
    }

    const result = await companySubscriptionService.assignSeat(
      subscription.id, 
      userId, 
      user.id
    );

    if (result.success) {
      await refreshData();
    }

    return result;
  };

  const unassignSeat = async (userId: string) => {
    if (!user) return { success: false, error: 'User not authenticated' };

    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('id', user.id)
      .single();

    if (!profile?.company_id) {
      return { success: false, error: 'No company found' };
    }

    const subscription = await companySubscriptionService.getCompanySubscription(profile.company_id);
    if (!subscription) {
      return { success: false, error: 'No active subscription' };
    }

    const result = await companySubscriptionService.unassignSeat(subscription.id, userId);

    if (result.success) {
      await refreshData();
    }

    return result;
  };

  return {
    createSubscription,
    assignSeat,
    unassignSeat
  };
};
