
import React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import OverviewTabContent from './tabs/OverviewTabContent';
import UsageTabContent from './tabs/UsageTabContent';
import SettingsTabContent from './tabs/SettingsTabContent';
import { Card } from '@/components/ui/card';
import { BarChart3, Settings, Home } from 'lucide-react';

interface ManagementTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  digitalTool: {
    id: string;
    name: string;
    type: string;
    subscription_tier: string;
    status: string;
    users_count: number;
    max_users: number;
    features: string[];
    purchase_date: string;
    renewal_date: string;
    monthly_cost: number;
  };
}

const ManagementTabs: React.FC<ManagementTabsProps> = ({ 
  activeTab, 
  setActiveTab, 
  digitalTool 
}) => {
  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
      <Card className="p-1 shadow-sm border-muted/40 bg-card/60 backdrop-blur-sm">
        <TabsList className="grid grid-cols-3 w-full bg-transparent">
          <TabsTrigger value="overview" className="flex items-center gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary font-medium">
            <Home className="h-4 w-4" />
            <span>Overview</span>
          </TabsTrigger>
          <TabsTrigger value="usage" className="flex items-center gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary font-medium">
            <BarChart3 className="h-4 w-4" />
            <span>Usage</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary font-medium">
            <Settings className="h-4 w-4" />
            <span>Settings</span>
          </TabsTrigger>
        </TabsList>
      </Card>
      
      <TabsContent value="overview" className="space-y-6 animate-fade-in">
        <OverviewTabContent digitalTool={digitalTool} />
      </TabsContent>
      
      <TabsContent value="usage" className="space-y-6 animate-fade-in">
        <UsageTabContent />
      </TabsContent>
      
      <TabsContent value="settings" className="space-y-6 animate-fade-in">
        <SettingsTabContent renewalDate={digitalTool.renewal_date} />
      </TabsContent>
    </Tabs>
  );
};

export default ManagementTabs;
