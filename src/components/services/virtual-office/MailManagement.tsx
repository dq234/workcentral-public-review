
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { MailItem } from '@/hooks/virtualOffice/types';
import MailTabs from './components/mail/MailTabs';
import MailList from './components/mail/MailList';
import ForwardMailDialog from './components/mail/ForwardMailDialog';
import { useMailManagementState } from './hooks/useMailManagementState';

interface MailManagementProps {
  mailItems: MailItem[];
  onForwardMail: (mailId: string, forwardingAddress: string) => Promise<boolean | null>;
  onArchiveMail: (mailId: string) => Promise<boolean | null>;
}

const MailManagement: React.FC<MailManagementProps> = ({ 
  mailItems, 
  onForwardMail, 
  onArchiveMail 
}) => {
  const {
    activeTab,
    forwardDialogOpen,
    currentMailItem,
    forwardingAddress,
    isForwarding,
    isArchiving,
    filteredMail,
    setActiveTab,
    setForwardDialogOpen,
    setForwardingAddress,
    handleForwardClick,
    handleForwardSubmit,
    handleArchive
  } = useMailManagementState({
    mailItems,
    onForwardMail,
    onArchiveMail
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Mail Management</CardTitle>
          <CardDescription>
            View and manage all mail received at your virtual office address
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MailTabs activeTab={activeTab} setActiveTab={setActiveTab}>
            <MailList 
              mailItems={filteredMail} 
              onForwardClick={handleForwardClick} 
              onArchive={handleArchive}
              isArchiving={isArchiving}
            />
          </MailTabs>
        </CardContent>
      </Card>

      <ForwardMailDialog 
        isOpen={forwardDialogOpen}
        setIsOpen={setForwardDialogOpen}
        currentMailItem={currentMailItem}
        forwardingAddress={forwardingAddress}
        setForwardingAddress={setForwardingAddress}
        isForwarding={isForwarding}
        handleForwardSubmit={handleForwardSubmit}
      />
    </div>
  );
};

export default MailManagement;
