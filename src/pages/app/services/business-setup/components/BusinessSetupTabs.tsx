
import React from 'react';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Settings, FileCheck2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface BusinessSetupTabsProps {
  activeTab: string;
}

const BusinessSetupTabs: React.FC<BusinessSetupTabsProps> = ({ activeTab }) => {
  return (
    <ScrollArea className="w-full max-w-full">
      <TabsList className="mb-8 bg-background/80 border border-muted p-1 rounded-lg shadow-sm w-max min-w-full flex-nowrap">
        <TabsTrigger 
          value="overview" 
          className="gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary font-medium whitespace-nowrap"
        >
          <FileText className="h-4 w-4" />
          Overview
        </TabsTrigger>
        <TabsTrigger 
          value="documents" 
          className="gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary font-medium whitespace-nowrap"
        >
          <FileCheck2 className="h-4 w-4" />
          Documents
        </TabsTrigger>
        <TabsTrigger 
          value="settings" 
          className="gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary font-medium whitespace-nowrap"
        >
          <Settings className="h-4 w-4" />
          Settings
        </TabsTrigger>
      </TabsList>
    </ScrollArea>
  );
};

export default BusinessSetupTabs;
