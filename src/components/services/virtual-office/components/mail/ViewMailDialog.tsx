
import React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { format, parseISO } from 'date-fns';
import { MailItem } from '@/hooks/virtualOffice/types';
import { Package, Mail, File } from 'lucide-react';

interface ViewMailDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  mailItem: MailItem | null;
}

const ViewMailDialog: React.FC<ViewMailDialogProps> = ({
  isOpen,
  setIsOpen,
  mailItem
}) => {
  if (!mailItem) return null;

  const getMailIcon = (type: string) => {
    switch (type) {
      case 'letter':
        return <Mail className="h-8 w-8" />;
      case 'package':
        return <Package className="h-8 w-8" />;
      case 'document':
        return <File className="h-8 w-8" />;
      default:
        return <Mail className="h-8 w-8" />;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Mail Details</DialogTitle>
          <DialogDescription>
            Detailed information about this mail item.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex items-center space-x-4">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              {getMailIcon(mailItem.type)}
            </div>
            <div>
              <h3 className="font-medium">{mailItem.sender}</h3>
              <p className="text-sm text-muted-foreground">
                Received {format(parseISO(mailItem.receivedDate), 'MMMM d, yyyy')}
              </p>
            </div>
          </div>
          
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Description</h4>
            <p className="text-sm">{mailItem.description}</p>
          </div>
          
          {mailItem.status === 'forwarded' && mailItem.forwardingAddress && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Forwarding Details</h4>
              <p className="text-sm">Forwarded to: {mailItem.forwardingAddress}</p>
              {mailItem.forwardingDate && (
                <p className="text-sm">
                  Date: {format(parseISO(mailItem.forwardingDate), 'MMMM d, yyyy')}
                </p>
              )}
            </div>
          )}
          
          {mailItem.imageUrl && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Mail Image</h4>
              <div className="aspect-video bg-muted rounded-md overflow-hidden">
                <img 
                  src={mailItem.imageUrl} 
                  alt="Mail item" 
                  className="object-cover w-full h-full"
                />
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={() => setIsOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ViewMailDialog;
