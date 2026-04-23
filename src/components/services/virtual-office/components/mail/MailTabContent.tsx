
import React from 'react';
import { MailItem } from '@/hooks/virtualOffice/types';
import MailList from './MailList';
import { TabsContent } from '@/components/ui/tabs';

interface MailTabContentProps {
  activeTab: string;
  mailItems: MailItem[];
  onForwardClick: (mail: MailItem) => void;
  onArchive: (mailId: string) => Promise<void>;
  isArchiving: boolean;
}

const MailTabContent: React.FC<MailTabContentProps> = ({
  activeTab,
  mailItems,
  onForwardClick,
  onArchive,
  isArchiving
}) => {
  return (
    <TabsContent value={activeTab} className="mt-0">
      <MailList 
        mailItems={mailItems} 
        onForwardClick={onForwardClick} 
        onArchive={onArchive}
        isArchiving={isArchiving}
      />
    </TabsContent>
  );
};

export default MailTabContent;
