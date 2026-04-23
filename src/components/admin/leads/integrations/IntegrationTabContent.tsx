
import React from 'react';
import IntegrationCard from './IntegrationCard';

interface IntegrationType {
  connected: boolean;
  name: string;
  status: string;
  lastSync: string;
}

interface IntegrationTabContentProps {
  integration: IntegrationType;
}

const IntegrationTabContent: React.FC<IntegrationTabContentProps> = ({ integration }) => {
  return (
    <div className="space-y-2">
      <IntegrationCard integration={integration} />
      <p className="text-sm text-muted-foreground">
        Last synced: {integration.lastSync}
      </p>
    </div>
  );
};

export default IntegrationTabContent;
