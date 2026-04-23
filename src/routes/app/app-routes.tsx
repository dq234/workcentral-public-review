
import React from 'react';
import { RouteObject } from 'react-router-dom';
import BulkOperationsPage from '@/pages/app/BulkOperationsPage';
import ThirdPartyIntegrationsPage from '@/pages/app/integrations/ThirdPartyIntegrationsPage';
import KYCOnboardingWizard from '@/pages/app/onboarding/KYCOnboardingWizard';
import ContractReviewPage from '@/pages/app/onboarding/ContractReviewPage';

const AppHome = () => (
  <div className="p-6">
    <h2 className="text-2xl font-bold mb-4">App Dashboard</h2>
    <p className="text-muted-foreground">Your personal workspace and tools.</p>
  </div>
);

export const appRoutes: RouteObject[] = [
  {
    path: 'tools',
    element: <AppHome />,
  },
  {
    path: 'bulk-operations',
    element: <BulkOperationsPage />,
  },
  {
    path: 'integrations',
    element: <ThirdPartyIntegrationsPage />,
  },
  {
    path: 'settings',
    element: <AppHome />,
  },
  {
    path: 'onboarding/kyc',
    element: <KYCOnboardingWizard />,
  },
  {
    path: 'onboarding/contracts',
    element: <ContractReviewPage />,
  },
];
