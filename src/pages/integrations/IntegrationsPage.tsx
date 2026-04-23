import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import IntegrationHub from '@/components/integrations/IntegrationHub';
import OAuthIntegrationHub from '@/components/integrations/OAuthIntegrationHub';
import EnhancedZapierIntegration from '@/components/integrations/EnhancedZapierIntegration';
import SmartNotificationRouter from '@/components/notifications/SmartNotificationRouter';

const IntegrationsPage: React.FC = () => {
  return (
    <div className="container mx-auto py-8">
      <Helmet>
        <title>Integrations | WorkCentral</title>
        <meta name="description" content="Connect your favorite tools and automate workflows with our integration hub" />
      </Helmet>
      
      <Tabs defaultValue="hub" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="hub">Integration Hub</TabsTrigger>
          <TabsTrigger value="oauth">OAuth Apps</TabsTrigger>
          <TabsTrigger value="zapier">Zapier</TabsTrigger>
          <TabsTrigger value="notifications">Smart Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="hub">
          <IntegrationHub />
        </TabsContent>

        <TabsContent value="oauth">
          <OAuthIntegrationHub />
        </TabsContent>

        <TabsContent value="zapier">
          <EnhancedZapierIntegration />
        </TabsContent>

        <TabsContent value="notifications">
          <SmartNotificationRouter />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default IntegrationsPage;