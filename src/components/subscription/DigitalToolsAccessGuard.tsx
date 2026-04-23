
import React from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { SubscriptionGuard } from './SubscriptionGuard';

interface DigitalToolsAccessGuardProps {
  children: React.ReactNode;
}

export const DigitalToolsAccessGuard: React.FC<DigitalToolsAccessGuardProps> = ({ children }) => {
  return (
    <SubscriptionGuard
      feature="Digital Tools"
      fallbackTitle="Digital Tools Access Required"
      fallbackDescription="Access to digital tools requires a Starter plan or higher. Upgrade to unlock productivity tools and integrations."
    >
      {children}
    </SubscriptionGuard>
  );
};
