import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { WorkflowBuilderDashboard } from '@/components/business-operations/WorkflowBuilderDashboard';
import { DocumentManagementHub } from '@/components/business-operations/DocumentManagementHub';
import { CRMAutomationDashboard } from '@/components/business-operations/CRMAutomationDashboard';

const BusinessOperationsPage: React.FC = () => {
  const workspaceId = 'default-workspace'; // Replace with actual workspace context

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Business Operations</h1>
        <p className="text-muted-foreground">
          Automate workflows, manage documents, and streamline business processes
        </p>
      </div>

      <Tabs defaultValue="workflows" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="workflows">Workflow Builder</TabsTrigger>
          <TabsTrigger value="documents">Document Management</TabsTrigger>
          <TabsTrigger value="crm-automation">CRM Automation</TabsTrigger>
        </TabsList>

        <TabsContent value="workflows">
          <WorkflowBuilderDashboard workspaceId={workspaceId} />
        </TabsContent>

        <TabsContent value="documents">
          <DocumentManagementHub workspaceId={workspaceId} />
        </TabsContent>

        <TabsContent value="crm-automation">
          <CRMAutomationDashboard workspaceId={workspaceId} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BusinessOperationsPage;