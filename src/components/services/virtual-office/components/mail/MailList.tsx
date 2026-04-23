
import React from 'react';
import { MailItem as MailItemType } from '@/hooks/virtualOffice/types';
import MailItemComponent from './MailItem';
import EmptyMailState from './EmptyMailState';

interface MailListProps {
  mailItems: MailItemType[];
  onForwardClick: (mail: MailItemType) => void;
  onArchive: (mailId: string) => Promise<void>;
  isArchiving: boolean;
}

const MailList: React.FC<MailListProps> = ({ 
  mailItems, 
  onForwardClick, 
  onArchive,
  isArchiving 
}) => {
  return (
    <>
      {mailItems.length > 0 ? (
        <div className="space-y-4">
          {mailItems.map((mail) => (
            <MailItemComponent 
              key={mail.id}
              mail={mail}
              onForwardClick={onForwardClick}
              onArchive={onArchive}
              isArchiving={isArchiving}
            />
          ))}
        </div>
      ) : (
        <EmptyMailState />
      )}
    </>
  );
};

export default MailList;
