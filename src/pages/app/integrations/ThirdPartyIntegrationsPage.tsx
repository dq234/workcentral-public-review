import React from 'react';
import { Helmet } from "react-helmet-async";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ThirdPartyIntegrationsHub from '@/components/integrations/ThirdPartyIntegrationsHub';
import OAuthIntegrationHub from '@/components/integrations/OAuthIntegrationHub';
import EnhancedZapierIntegration from '@/components/integrations/EnhancedZapierIntegration';

const ThirdPartyIntegrationsPage: React.FC = () => {
  return (
    <div>
      <Helmet>
        <title>Third-party Integrations | Business Hub</title>
        <meta name="description" content="Salesforce, DocuSign, ZohoSign, and Zapier integrations" />
      </Helmet>
      <Tabs defaultValue="hub" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="hub">Third-party Hub</TabsTrigger>
          <TabsTrigger value="oauth">OAuth Apps</TabsTrigger>
          <TabsTrigger value="zapier">Zapier</TabsTrigger>
        </TabsList>

        <TabsContent value="hub">
          <ThirdPartyIntegrationsHub />
        </TabsContent>

        <TabsContent value="oauth">
          <OAuthIntegrationHub />
        </TabsContent>

        <TabsContent value="zapier">
          <EnhancedZapierIntegration />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ThirdPartyIntegrationsPage;