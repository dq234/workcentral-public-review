
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { UseBusinessSetupDetailsResult, useBusinessSetupDetails } from '@/hooks/businessSetup/useBusinessSetupDetails';

// Import components
import BusinessSetupHeader from './components/BusinessSetupHeader';
import BusinessSetupTabs from './components/BusinessSetupTabs';
import OverviewTab from './components/tabs/OverviewTab';
import DocumentsTab from './components/tabs/DocumentsTab';
import SettingsTab from './components/tabs/SettingsTab';
import LoadingState from './components/LoadingState';
import ErrorState from './components/ErrorState';

const BusinessSetupManagement: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState("overview");
  const { businessSetup, documents, loading, error, refreshData }: UseBusinessSetupDetailsResult = useBusinessSetupDetails(id);

  if (loading) {
    return <LoadingState />;
  }

  if (error || !businessSetup) {
    return <ErrorState />;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <BusinessSetupHeader businessSetup={businessSetup} />
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <BusinessSetupTabs activeTab={activeTab} />
        
        <TabsContent value="overview">
          <OverviewTab businessSetup={businessSetup} />
        </TabsContent>
        
        <TabsContent value="documents">
          <DocumentsTab documents={documents} />
        </TabsContent>
        
        <TabsContent value="settings">
          <SettingsTab businessSetup={businessSetup} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BusinessSetupManagement;
