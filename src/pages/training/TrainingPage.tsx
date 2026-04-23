import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import InternalDocumentationTraining from '@/components/training/InternalDocumentationTraining';
import { UnifiedSalesTraining } from '@/components/training/UnifiedSalesTraining';

const TrainingPage: React.FC = () => {
  return (
    <div className="container mx-auto py-8">
      <Helmet>
        <title>Learning Center | WorkCentral</title>
        <meta name="description" content="Access training modules, documentation, and knowledge resources" />
      </Helmet>
      
      <Tabs defaultValue="documentation" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="documentation">System Documentation</TabsTrigger>
          <TabsTrigger value="sales-training">Sales System Training</TabsTrigger>
        </TabsList>
        
        <TabsContent value="documentation">
          <InternalDocumentationTraining />
        </TabsContent>
        
        <TabsContent value="sales-training">
          <UnifiedSalesTraining />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TrainingPage;