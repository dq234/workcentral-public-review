import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DocumentTemplateManager from '@/components/signature/DocumentTemplateManager';
import SignatureWorkflow from '@/components/signature/SignatureWorkflow';
import ClientSigningInterface from '@/components/signature/ClientSigningInterface';

const ClientAgreementsTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <Tabs defaultValue="templates" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="templates">Document Templates</TabsTrigger>
          <TabsTrigger value="workflow">Signature Workflow</TabsTrigger>
          <TabsTrigger value="client-view">Client View</TabsTrigger>
        </TabsList>
        
        <TabsContent value="templates" className="space-y-6">
          <DocumentTemplateManager />
        </TabsContent>
        
        <TabsContent value="workflow" className="space-y-6">
          <SignatureWorkflow />
        </TabsContent>
        
        <TabsContent value="client-view" className="space-y-6">
          <ClientSigningInterface />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ClientAgreementsTab;