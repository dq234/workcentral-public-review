
import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { userSubscriptionService, UserSubscription, AvailableService } from '@/services/subscriptions/userSubscriptionService';

export const useUserSubscriptions = () => {
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState<UserSubscription[]>([]);
  const [availableServices, setAvailableServices] = useState<AvailableService[]>([]);
  const [billingHistory, setBillingHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSubscriptionData = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const [userSubs, available, billing] = await Promise.all([
          userSubscriptionService.getUserSubscriptions(user.id),
          userSubscriptionService.getAvailableServices(user.id),
          userSubscriptionService.getUserBillingHistory(user.id)
        ]);

        setSubscriptions(userSubs);
        setAvailableServices(available);
        setBillingHistory(billing);
      } catch (error) {
        console.error('Error loading subscription data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadSubscriptionData();
  }, [user]);

  const getServiceStatus = (serviceType: string) => {
    const subscription = subscriptions.find(sub => sub.service_type === serviceType);
    if (subscription) {
      return subscription.status === 'active' ? 'subscribed' : 'pending';
    }
    return 'available';
  };

  const getTotalMonthlySpend = () => {
    return subscriptions
      .filter(sub => sub.status === 'active' && sub.monthly_cost > 0)
      .reduce((sum, sub) => sum + sub.monthly_cost, 0);
  };

  const getActiveSubscriptionsCount = () => {
    return subscriptions.filter(sub => sub.status === 'active').length;
  };

  return {
    subscriptions,
    availableServices,
    billingHistory,
    loading,
    getServiceStatus,
    getTotalMonthlySpend,
    getActiveSubscriptionsCount
  };
};
