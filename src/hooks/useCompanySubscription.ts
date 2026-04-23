
import { useCompanySubscriptionData } from './subscription/useCompanySubscriptionData';
import { useCompanySubscriptionActions } from './subscription/useCompanySubscriptionActions';
import { useCompanySubscriptionHelpers } from './subscription/useCompanySubscriptionHelpers';

export const useCompanySubscription = () => {
  const {
    subscription,
    plans,
    seatAssignments,
    serviceEntitlements,
    loading,
    error,
    refreshData
  } = useCompanySubscriptionData();

  const {
    createSubscription,
    assignSeat,
    unassignSeat
  } = useCompanySubscriptionActions(refreshData);

  const {
    hasServiceAccess,
    incrementUsage,
    getAvailableSeats,
    isUserAssigned,
    getServiceQuota
  } = useCompanySubscriptionHelpers(subscription, seatAssignments, serviceEntitlements);

  return {
    subscription,
    plans,
    seatAssignments,
    serviceEntitlements,
    loading,
    error,
    createSubscription,
    assignSeat,
    unassignSeat,
    hasServiceAccess,
    incrementUsage,
    getAvailableSeats,
    isUserAssigned,
    getServiceQuota
  };
};
