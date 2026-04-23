import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building, FileText, Signature, Zap, Settings, Key, Webhook, BarChart3 } from "lucide-react";
import SalesforceIntegration from './SalesforceIntegration';
import DocuSignIntegration from './DocuSignIntegration';
import ZohoSignIntegration from './ZohoSignIntegration';
import ZapierIntegration from './ZapierIntegration';
import EnhancedThirdPartyIntegrationsHub from './EnhancedThirdPartyIntegrationsHub';
import APIKeyManager from './APIKeyManager';
import IntegrationWebhookManager from './IntegrationWebhookManager';

const ThirdPartyIntegrationsHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">Third-party Integrations</h1>
          <p className="text-muted-foreground">Connect with external services and platforms</p>
        </div>
      </div>

      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-2 md:grid-cols-7 max-w-5xl mx-auto">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="salesforce" className="flex items-center gap-2">
            <Building className="h-4 w-4" />
            Salesforce
          </TabsTrigger>
          <TabsTrigger value="docusign" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            DocuSign
          </TabsTrigger>
          <TabsTrigger value="zohosign" className="flex items-center gap-2">
            <Signature className="h-4 w-4" />
            ZohoSign
          </TabsTrigger>
          <TabsTrigger value="zapier" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Zapier
          </TabsTrigger>
          <TabsTrigger value="api-keys" className="flex items-center gap-2">
            <Key className="h-4 w-4" />
            API Keys
          </TabsTrigger>
          <TabsTrigger value="webhooks" className="flex items-center gap-2">
            <Webhook className="h-4 w-4" />
            Webhooks
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <EnhancedThirdPartyIntegrationsHub />
        </TabsContent>

        <TabsContent value="salesforce" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Salesforce Integration</CardTitle>
            </CardHeader>
            <CardContent>
              <SalesforceIntegration />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="docusign" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>DocuSign Integration</CardTitle>
            </CardHeader>
            <CardContent>
              <DocuSignIntegration />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="zohosign" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>ZohoSign Integration</CardTitle>
            </CardHeader>
            <CardContent>
              <ZohoSignIntegration />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="zapier" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Zapier Integration</CardTitle>
            </CardHeader>
            <CardContent>
              <ZapierIntegration />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api-keys" className="space-y-6">
          <APIKeyManager />
        </TabsContent>

        <TabsContent value="webhooks" className="space-y-6">
          <IntegrationWebhookManager />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ThirdPartyIntegrationsHub;
