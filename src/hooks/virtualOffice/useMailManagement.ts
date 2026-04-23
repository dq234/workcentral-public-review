
import { useState } from 'react';
import { toast } from 'sonner';
import { MailItem, VirtualOfficeData } from './types';

export const useMailManagement = (
  virtualOffice: VirtualOfficeData | null,
  setVirtualOffice: React.Dispatch<React.SetStateAction<VirtualOfficeData | null>>
) => {
  const [mailLoading, setMailLoading] = useState<boolean>(false);
  
  // Forward mail
  const forwardMail = async (mailId: string, forwardingAddress: string) => {
    if (!virtualOffice) return null;
    setMailLoading(true);

    try {
      // Simulate API call
      const updatedMail = virtualOffice.mail.map(mail => {
        if (mail.id === mailId) {
          return {
            ...mail,
            status: 'forwarded' as const,
            forwardingAddress,
            forwardingDate: new Date().toISOString()
          };
        }
        return mail;
      });

      setVirtualOffice({
        ...virtualOffice,
        mail: updatedMail,
        mailStats: {
          ...virtualOffice.mailStats,
          newItems: virtualOffice.mailStats.newItems - 1,
          forwardedItems: virtualOffice.mailStats.forwardedItems + 1
        }
      });

      return true;
    } catch (error) {
      console.error('Error forwarding mail:', error);
      toast.error('Failed to forward mail. Please try again.');
      return false;
    } finally {
      setMailLoading(false);
    }
  };

  // Archive mail
  const archiveMail = async (mailId: string) => {
    if (!virtualOffice) return null;
    setMailLoading(true);

    try {
      // Simulate API call
      const mailItem = virtualOffice.mail.find(m => m.id === mailId);
      const updatedMail = virtualOffice.mail.map(mail => {
        if (mail.id === mailId) {
          return {
            ...mail,
            status: 'archived' as const
          };
        }
        return mail;
      });

      // Update stats if necessary
      let newItems = virtualOffice.mailStats.newItems;
      if (mailItem && mailItem.status === 'new') {
        newItems -= 1;
      }

      setVirtualOffice({
        ...virtualOffice,
        mail: updatedMail,
        mailStats: {
          ...virtualOffice.mailStats,
          newItems
        }
      });

      return true;
    } catch (error) {
      console.error('Error archiving mail:', error);
      toast.error('Failed to archive mail. Please try again.');
      return false;
    } finally {
      setMailLoading(false);
    }
  };
  
  return {
    forwardMail,
    archiveMail,
    mailLoading
  };
};
