
import React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { MailItem } from '@/hooks/virtualOffice/types';

interface ForwardMailDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  currentMailItem: MailItem | null;
  forwardingAddress: string;
  setForwardingAddress: (address: string) => void;
  isForwarding: boolean;
  handleForwardSubmit: () => Promise<void>;
}

const ForwardMailDialog: React.FC<ForwardMailDialogProps> = ({
  isOpen,
  setIsOpen,
  forwardingAddress,
  setForwardingAddress,
  isForwarding,
  handleForwardSubmit
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Forward Mail</DialogTitle>
          <DialogDescription>
            Enter the address where you would like to forward this mail.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="forwarding-address">Forwarding Address</Label>
            <Input
              id="forwarding-address"
              placeholder="Enter full address including name, street, city, state, zip"
              value={forwardingAddress}
              onChange={(e) => setForwardingAddress(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleForwardSubmit} disabled={isForwarding || !forwardingAddress.trim()}>
            {isForwarding ? 'Forwarding...' : 'Forward Mail'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ForwardMailDialog;
