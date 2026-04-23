
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmailCampaign } from '../../types';

interface CreateEmailCampaignDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateCampaign: (campaign: EmailCampaign) => void;
}

const CreateEmailCampaignDialog: React.FC<CreateEmailCampaignDialogProps> = ({
  isOpen,
  onClose,
  onCreateCampaign
}) => {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [status, setStatus] = useState('draft');
  const [scheduledDate, setScheduledDate] = useState('');
  const [recipients, setRecipients] = useState('');
  
  const handleSubmit = () => {
    if (!name) return;
    
    const newCampaign: EmailCampaign = {
      id: '', // Will be set by parent component
      name,
      subject,
      status: status as any,
      scheduledDate: status === 'scheduled' ? scheduledDate : undefined,
      sentDate: undefined,
      recipients: recipients ? parseInt(recipients) : null,
      opens: null,
      clicks: null
    };
    
    onCreateCampaign(newCampaign);
    resetForm();
  };
  
  const resetForm = () => {
    setName('');
    setSubject('');
    setStatus('draft');
    setScheduledDate('');
    setRecipients('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create Email Campaign</DialogTitle>
          <DialogDescription>
            Enter the details for your new email marketing campaign.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Campaign Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="July Newsletter"
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="subject">Email Subject Line</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Your July Newsletter is Here!"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger id="status">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {status === 'scheduled' && (
              <div className="grid gap-2">
                <Label htmlFor="scheduledDate">Scheduled Date</Label>
                <Input
                  id="scheduledDate"
                  type="datetime-local"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                />
              </div>
            )}
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="recipients">Estimated Recipients</Label>
            <Input
              id="recipients"
              type="number"
              placeholder="2500"
              value={recipients}
              onChange={(e) => setRecipients(e.target.value)}
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="list">Recipient List</Label>
            <Select defaultValue="main">
              <SelectTrigger id="list">
                <SelectValue placeholder="Select List" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="main">Main Subscribers</SelectItem>
                <SelectItem value="newsletter">Newsletter Subscribers</SelectItem>
                <SelectItem value="customers">Customers</SelectItem>
                <SelectItem value="leads">Leads</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit}>
            {status === 'draft' ? 'Save as Draft' : 'Schedule Email'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateEmailCampaignDialog;
