
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MailManagement from './MailManagement';
import AddressSelection from './AddressSelection';
import OverviewTab from './tabs/OverviewTab';
import StatusBadge from './components/StatusBadge';
import { VirtualOfficeData, MailItem, VirtualOfficeAddress } from '@/hooks/virtualOffice/types';

interface VirtualOfficeManagementProps {
  virtualOffice: VirtualOfficeData;
  onForwardMail: (mailId: string, forwardingAddress: string) => Promise<boolean | null>;
  onArchiveMail: (mailId: string) => Promise<boolean | null>;
  onUpdateAddress: (addressId: string) => Promise<boolean | null>;
}

const VirtualOfficeManagement: React.FC<VirtualOfficeManagementProps> = ({
  virtualOffice,
  onForwardMail,
  onArchiveMail,
  onUpdateAddress
}) => {
  const [selectedTab, setSelectedTab] = useState('overview');

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Virtual Office Management</h1>
          <p className="text-muted-foreground">
            Manage your virtual office, mail, and address settings
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <StatusBadge status={virtualOffice.status} />
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid grid-cols-3 mb-8 max-w-md">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="mail">Mail</TabsTrigger>
          <TabsTrigger value="address">Address</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8">
          <OverviewTab virtualOffice={virtualOffice} />
        </TabsContent>

        <TabsContent value="mail">
          <MailManagement 
            mailItems={virtualOffice.mail} 
            onForwardMail={onForwardMail}
            onArchiveMail={onArchiveMail}
          />
        </TabsContent>

        <TabsContent value="address">
          <AddressSelection 
            currentAddress={virtualOffice.address}
            onUpdateAddress={onUpdateAddress}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default VirtualOfficeManagement;
