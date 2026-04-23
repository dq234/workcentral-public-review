
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import IntegrationTabContent from './IntegrationTabContent';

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

interface IntegrationTabsProps {
  integrations: IntegrationsState;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const IntegrationTabs: React.FC<IntegrationTabsProps> = ({ 
  integrations, 
  activeTab, 
  setActiveTab 
}) => {
  return (
    <Tabs defaultValue={activeTab} className="space-y-4">
      <TabsList>
        <TabsTrigger value="crm" onClick={() => setActiveTab("crm")}>
          CRM
        </TabsTrigger>
        <TabsTrigger value="email" onClick={() => setActiveTab("email")}>
          Email
        </TabsTrigger>
        <TabsTrigger value="zapier" onClick={() => setActiveTab("zapier")}>
          Zapier
        </TabsTrigger>
      </TabsList>
      <TabsContent value="crm">
        <IntegrationTabContent integration={integrations.crm} />
      </TabsContent>
      <TabsContent value="email">
        <IntegrationTabContent integration={integrations.email} />
      </TabsContent>
      <TabsContent value="zapier">
        <IntegrationTabContent integration={integrations.zapier} />
      </TabsContent>
    </Tabs>
  );
};

export default IntegrationTabs;
