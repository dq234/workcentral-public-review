import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Loader2, Send } from 'lucide-react';
import { EmailTemplate } from '@/hooks/recruitment/useRecruitmentEmails';

interface SendEmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template?: EmailTemplate | null;
  candidate?: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
  } | null;
  jobTitle?: string;
  onSend: (params: {
    type: 'application_receipt' | 'status_update' | 'interview_schedule';
    candidateEmail: string;
    candidateName: string;
    positionTitle: string;
    status?: string;
    additionalNotes?: string;
  }) => Promise<void>;
  isSending: boolean;
}

const SendEmailDialog: React.FC<SendEmailDialogProps> = ({
  open,
  onOpenChange,
  template,
  candidate,
  jobTitle,
  onSend,
  isSending
}) => {
  const [emailType, setEmailType] = useState<string>('status_update');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [positionTitle, setPositionTitle] = useState('');
  const [status, setStatus] = useState('under_review');
  const [additionalNotes, setAdditionalNotes] = useState('');

  useEffect(() => {
    if (candidate) {
      setRecipientEmail(candidate.email);
      setRecipientName(`${candidate.first_name} ${candidate.last_name}`);
    }
    if (jobTitle) {
      setPositionTitle(jobTitle);
    }
    if (template) {
      // Map template category to email type
      const typeMap: Record<string, string> = {
        'interview': 'interview_schedule',
        'offer': 'status_update',
        'rejection': 'status_update',
        'follow_up': 'status_update',
        'recruitment': 'application_receipt'
      };
      setEmailType(typeMap[template.template_category] || 'status_update');
    }
  }, [candidate, jobTitle, template]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    await onSend({
      type: emailType as any,
      candidateEmail: recipientEmail,
      candidateName: recipientName,
      positionTitle,
      status: emailType === 'status_update' ? status : undefined,
      additionalNotes: additionalNotes || undefined
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Send Email</DialogTitle>
          <DialogDescription>
            {template 
              ? `Using template: ${template.template_name}`
              : 'Send a recruitment email to a candidate'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Email Type</Label>
            <Select value={emailType} onValueChange={setEmailType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="application_receipt">Application Receipt</SelectItem>
                <SelectItem value="status_update">Status Update</SelectItem>
                <SelectItem value="interview_schedule">Interview Schedule</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Recipient Email</Label>
              <Input
                id="email"
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="candidate@email.com"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Recipient Name</Label>
              <Input
                id="name"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="John Doe"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="position">Position Title</Label>
            <Input
              id="position"
              value={positionTitle}
              onChange={(e) => setPositionTitle(e.target.value)}
              placeholder="Software Engineer"
              required
            />
          </div>

          {emailType === 'status_update' && (
            <div className="space-y-2">
              <Label>Application Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="shortlisted">Shortlisted</SelectItem>
                  <SelectItem value="interview_scheduled">Interview Scheduled</SelectItem>
                  <SelectItem value="offer_extended">Offer Extended</SelectItem>
                  <SelectItem value="hired">Hired</SelectItem>
                  <SelectItem value="rejected">Not Selected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              placeholder="Any additional information to include..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSending}>
              {isSending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <Send className="mr-2 h-4 w-4" />
              Send Email
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SendEmailDialog;
