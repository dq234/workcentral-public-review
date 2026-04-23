import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import WorkflowTemplatesLibrary from '@/components/automation/WorkflowTemplatesLibrary';
import WorkflowBuilder from '@/components/admin/workflow/WorkflowBuilder';
import VisualWorkflowBuilder from '@/components/automation/VisualWorkflowBuilder';

const AutomationPage: React.FC = () => {
  return (
    <div className="container mx-auto py-8">
      <Helmet>
        <title>Automation & Workflows | WorkCentral</title>
        <meta name="description" content="Automate your business processes with intelligent workflows and ready-to-use templates" />
      </Helmet>
      
      <Tabs defaultValue="templates" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="templates">Template Library</TabsTrigger>
          <TabsTrigger value="builder">Workflow Builder</TabsTrigger>
          <TabsTrigger value="visual">Visual Builder</TabsTrigger>
        </TabsList>

        <TabsContent value="templates">
          <WorkflowTemplatesLibrary />
        </TabsContent>

        <TabsContent value="builder">
          <WorkflowBuilder />
        </TabsContent>

        <TabsContent value="visual">
          <VisualWorkflowBuilder />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AutomationPage;