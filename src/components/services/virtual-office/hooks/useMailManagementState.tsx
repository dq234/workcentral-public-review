
import { useState } from 'react';
import { MailItem } from '@/hooks/virtualOffice/types';

interface UseMailManagementStateProps {
  mailItems: MailItem[];
  onForwardMail: (mailId: string, forwardingAddress: string) => Promise<boolean | null>;
  onArchiveMail: (mailId: string) => Promise<boolean | null>;
}

export const useMailManagementState = ({
  mailItems,
  onForwardMail,
  onArchiveMail
}: UseMailManagementStateProps) => {
  const [activeTab, setActiveTab] = useState('all');
  const [forwardDialogOpen, setForwardDialogOpen] = useState(false);
  const [currentMailItem, setCurrentMailItem] = useState<MailItem | null>(null);
  const [forwardingAddress, setForwardingAddress] = useState('');
  const [isForwarding, setIsForwarding] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);

  const handleForwardClick = (mail: MailItem) => {
    setCurrentMailItem(mail);
    setForwardingAddress(mail.forwardingAddress || '');
    setForwardDialogOpen(true);
  };

  const handleForwardSubmit = async () => {
    if (!currentMailItem || !forwardingAddress.trim()) return;
    
    setIsForwarding(true);
    try {
      const success = await onForwardMail(currentMailItem.id, forwardingAddress);
      if (success) {
        setForwardDialogOpen(false);
      }
    } finally {
      setIsForwarding(false);
    }
  };

  const handleArchive = async (mailId: string) => {
    setIsArchiving(true);
    try {
      await onArchiveMail(mailId);
    } finally {
      setIsArchiving(false);
    }
  };

  const filteredMail = mailItems.filter(mail => {
    if (activeTab === 'all') return true;
    if (activeTab === 'new') return mail.status === 'new';
    if (activeTab === 'forwarded') return mail.status === 'forwarded';
    if (activeTab === 'archived') return mail.status === 'archived';
    return true;
  });

  return {
    // State
    activeTab,
    forwardDialogOpen,
    currentMailItem,
    forwardingAddress,
    isForwarding,
    isArchiving,
    filteredMail,
    
    // Actions
    setActiveTab,
    setForwardDialogOpen,
    setForwardingAddress,
    handleForwardClick,
    handleForwardSubmit,
    handleArchive
  };
};
