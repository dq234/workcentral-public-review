
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import IntegrationsHeader from './integrations/IntegrationsHeader';
import IntegrationTabs from './integrations/IntegrationTabs';
import useLeadIntegrations from './hooks/useLeadIntegrations';

const LeadIntegrations: React.FC = () => {
  const {
    isUpdatingScores,
    setIsUpdatingScores,
    activeTab,
    setActiveTab,
    integrations
  } = useLeadIntegrations();

  return (
    <div className="space-y-6">
      <IntegrationsHeader 
        isUpdatingScores={isUpdatingScores}
        setIsUpdatingScores={setIsUpdatingScores}
      />

      <Card>
        <CardHeader>
          <CardTitle>Connected Integrations</CardTitle>
          <CardDescription>
            Manage your lead integrations and connections here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <IntegrationTabs 
            integrations={integrations}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default LeadIntegrations;
