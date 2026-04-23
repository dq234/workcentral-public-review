
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Package, Mail, File, Eye, Forward, Archive } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { MailItem as MailItemType } from '@/hooks/virtualOffice/types';
import ViewMailDialog from './ViewMailDialog';

interface MailItemProps {
  mail: MailItemType;
  onForwardClick: (mail: MailItemType) => void;
  onArchive: (mailId: string) => Promise<void>;
  isArchiving: boolean;
}

const MailItemComponent: React.FC<MailItemProps> = ({ 
  mail, 
  onForwardClick, 
  onArchive,
  isArchiving
}) => {
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const getMailIcon = (type: string) => {
    switch (type) {
      case 'letter':
        return <Mail className="h-5 w-5" />;
      case 'package':
        return <Package className="h-5 w-5" />;
      case 'document':
        return <File className="h-5 w-5" />;
      default:
        return <Mail className="h-5 w-5" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return <Badge className="bg-blue-500">New</Badge>;
      case 'viewed':
        return <Badge variant="outline">Viewed</Badge>;
      case 'forwarded':
        return <Badge className="bg-green-500">Forwarded</Badge>;
      case 'archived':
        return <Badge variant="secondary">Archived</Badge>;
      default:
        return null;
    }
  };

  const handleViewClick = () => {
    setViewDialogOpen(true);
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg">
        <div className="flex items-center mb-3 sm:mb-0">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mr-4">
            {getMailIcon(mail.type)}
          </div>
          <div>
            <div className="flex items-center">
              <h4 className="font-medium">{mail.sender}</h4>
              <div className="ml-2">{getStatusBadge(mail.status)}</div>
            </div>
            <p className="text-sm text-muted-foreground">{mail.description}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Received {format(parseISO(mail.receivedDate), 'MMM d, yyyy')}
            </p>
            {mail.status === 'forwarded' && mail.forwardingAddress && (
              <p className="text-xs text-muted-foreground mt-1">
                Forwarded to: {mail.forwardingAddress} 
                {mail.forwardingDate && ` on ${format(parseISO(mail.forwardingDate), 'MMM d, yyyy')}`}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex space-x-2 w-full sm:w-auto">
          <Button 
            variant="outline" 
            size="sm"
            className="flex-1 sm:flex-none"
            onClick={handleViewClick}
          >
            <Eye className="h-4 w-4 mr-2" />
            View
          </Button>
          {mail.status !== 'forwarded' && mail.status !== 'archived' && (
            <Button 
              variant="outline" 
              size="sm"
              className="flex-1 sm:flex-none"
              onClick={() => onForwardClick(mail)}
            >
              <Forward className="h-4 w-4 mr-2" />
              Forward
            </Button>
          )}
          {mail.status !== 'archived' && (
            <Button 
              variant="outline" 
              size="sm"
              className="flex-1 sm:flex-none"
              onClick={() => onArchive(mail.id)}
              disabled={isArchiving}
            >
              <Archive className="h-4 w-4 mr-2" />
              Archive
            </Button>
          )}
        </div>
      </div>

      <ViewMailDialog 
        isOpen={viewDialogOpen}
        setIsOpen={setViewDialogOpen}
        mailItem={mail}
      />
    </>
  );
};

export default MailItemComponent;
