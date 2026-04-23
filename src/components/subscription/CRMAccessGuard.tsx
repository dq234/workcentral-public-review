
import React from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { SubscriptionGuard } from './SubscriptionGuard';

interface CRMAccessGuardProps {
  children: React.ReactNode;
}

export const CRMAccessGuard: React.FC<CRMAccessGuardProps> = ({ children }) => {
  return (
    <SubscriptionGuard
      feature="CRM"
      fallbackTitle="CRM Access Required"
      fallbackDescription="Access to CRM features requires a Starter plan or higher. Upgrade your plan to manage contacts, deals, and customer relationships."
    >
      {children}
    </SubscriptionGuard>
  );
};
