
import React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import GeneralSettingsTab from '../settings/GeneralSettingsTab';
import SocialAccountsTab from '../settings/SocialAccountsTab';
import EmailSettingsTab from '../settings/EmailSettingsTab';
import IntegrationsTab from '../settings/IntegrationsTab';

const SettingsTab: React.FC = () => {
  return (
    <div className="space-y-8">
      <Tabs defaultValue="general">
        <TabsList className="w-full max-w-md">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="accounts">Social Accounts</TabsTrigger>
          <TabsTrigger value="email">Email Settings</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
        </TabsList>
        
        <TabsContent value="general" className="space-y-6 mt-6">
          <GeneralSettingsTab />
        </TabsContent>
        
        <TabsContent value="accounts" className="space-y-6 mt-6">
          <SocialAccountsTab />
        </TabsContent>
        
        <TabsContent value="email" className="space-y-6 mt-6">
          <EmailSettingsTab />
        </TabsContent>
        
        <TabsContent value="integrations" className="space-y-6 mt-6">
          <IntegrationsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SettingsTab;
