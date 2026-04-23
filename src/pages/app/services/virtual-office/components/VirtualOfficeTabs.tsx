import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VirtualOfficeDetails } from "@/hooks/virtualOffice/useVirtualOfficeDetails";
import OverviewTab from './tabs/OverviewTab';
import MailTab from './tabs/MailTab';
import SettingsTab from './tabs/SettingsTab';
import SubscriptionManagementTab from './tabs/SubscriptionManagementTab';
import { Home, Mail, Settings, CreditCard } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface VirtualOfficeTabsProps {
  virtualOffice: VirtualOfficeDetails;
}

const VirtualOfficeTabs: React.FC<VirtualOfficeTabsProps> = ({ virtualOffice }) => {
  const [activeTab, setActiveTab] = useState('overview');
  
  // Map virtual office data to subscription data format
  const subscriptionData = virtualOffice ? {
    id: virtualOffice.id,
    status: 'active',
    planName: virtualOffice.plan || 'Standard',
    planId: '',
    billingCycle: 'monthly',
    currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    autoRenew: true,
    monthlyPrice: 71710,
    totalPrice: 71710
  } : null;
  
  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
      <ScrollArea className="w-full max-w-full">
        <TabsList className="grid grid-cols-4 w-full max-w-lg bg-background/80 border border-muted p-1 rounded-lg shadow-sm">
          <TabsTrigger 
            value="overview" 
            className="gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary font-medium"
          >
            <Home className="h-4 w-4" />
            <span className="hidden sm:inline whitespace-nowrap">Overview</span>
          </TabsTrigger>
          <TabsTrigger 
            value="mail" 
            className="gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary font-medium"
          >
            <Mail className="h-4 w-4" />
            <span className="hidden sm:inline whitespace-nowrap">Mail</span>
          </TabsTrigger>
          <TabsTrigger 
            value="subscription" 
            className="gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary font-medium"
          >
            <CreditCard className="h-4 w-4" />
            <span className="hidden sm:inline whitespace-nowrap">Billing</span>
          </TabsTrigger>
          <TabsTrigger 
            value="settings" 
            className="gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary font-medium"
          >
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline whitespace-nowrap">Settings</span>
          </TabsTrigger>
        </TabsList>
      </ScrollArea>
      
      <TabsContent value="overview" className="space-y-6 animate-fade-in">
        <OverviewTab virtualOffice={virtualOffice} />
      </TabsContent>
      
      <TabsContent value="mail" className="space-y-6 animate-fade-in">
        <MailTab />
      </TabsContent>
      
      <TabsContent value="subscription" className="space-y-6 animate-fade-in">
        <SubscriptionManagementTab 
          subscription={subscriptionData} 
          onRefresh={() => window.location.reload()} 
        />
      </TabsContent>
      
      <TabsContent value="settings" className="space-y-6 animate-fade-in">
        <SettingsTab />
      </TabsContent>
    </Tabs>
  );
};

export default VirtualOfficeTabs;
