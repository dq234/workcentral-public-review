
import { useState } from 'react';

interface IntegrationsState {
  crm: {
    connected: boolean;
    name: string;
    status: string;
    lastSync: string;
  };
  email: {
    connected: boolean;
    name: string;
    status: string;
    lastSync: string;
  };
  zapier: {
    connected: boolean;
    name: string;
    status: string;
    lastSync: string;
  };
}

const useLeadIntegrations = () => {
  const [isUpdatingScores, setIsUpdatingScores] = useState(false);
  const [activeTab, setActiveTab] = useState("crm");
  const [integrations, setIntegrations] = useState<IntegrationsState>({
    crm: {
      connected: true,
      name: "WorkCentral CRM",
      status: "active",
      lastSync: "2 hours ago"
    },
    email: {
      connected: true,
      name: "WorkCentral Email",
      status: "active",
      lastSync: "3 hours ago"
    },
    zapier: {
      connected: false,
      name: "Zapier",
      status: "inactive",
      lastSync: "Never"
    }
  });

  return {
    isUpdatingScores,
    setIsUpdatingScores,
    activeTab,
    setActiveTab,
    integrations,
    setIntegrations
  };
};

export default useLeadIntegrations;
