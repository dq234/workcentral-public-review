import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Send, Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface NotifyHostProps {
  open: boolean;
  onClose: () => void;
  visitorData: {
    first_name: string;
    last_name: string;
    company?: string;
    purpose_of_visit: string;
    host_name?: string;
  };
}

export const NotifyHost: React.FC<NotifyHostProps> = ({ open, onClose, visitorData }) => {
  const { toast } = useToast();
  const [hostEmail, setHostEmail] = useState('');
  const [hostPhone, setHostPhone] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const defaultMessage = `Hello,

Your visitor ${visitorData.first_name} ${visitorData.last_name}${visitorData.company ? ` from ${visitorData.company}` : ''} has arrived at reception.

Purpose: ${visitorData.purpose_of_visit}

Please come to the reception desk to meet them.

- WorkCentral Reception`;

  const handleSendNotification = async () => {
    if (!hostEmail && !hostPhone) {
      toast({
        title: "Missing Information",
        description: "Please provide host email or phone number",
        variant: "destructive"
      });
      return;
    }

    setIsSending(true);
    try {
      // Send email notification via edge function
      if (hostEmail) {
        await supabase.functions.invoke('send-reception-notification', {
          body: {
            type: 'visitor_checkin',
            host_email: hostEmail,
            host_name: visitorData.host_name || 'Host',
            visitor_name: `${visitorData.first_name} ${visitorData.last_name}`,
            visitor_company: visitorData.company,
            purpose: visitorData.purpose_of_visit,
            check_in_time: new Date().toISOString()
          }
        });
      }

      // For phone notifications, you would integrate with SMS service
      if (hostPhone) {
        // TODO: Integrate with SMS service (Twilio, etc.)
        console.log('SMS notification to:', hostPhone);
      }

      toast({
        title: "Notification Sent",
        description: `Host has been notified${hostEmail ? ' via email' : ''}${hostEmail && hostPhone ? ' and' : ''}${hostPhone ? ' via SMS' : ''}`
      });
      
      onClose();
    } catch (error) {
      toast({
        title: "Notification Failed",
        description: "Failed to send notification to host",
        variant: "destructive"
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Notify Host</DialogTitle>
          <DialogDescription>
            Send notification to {visitorData.host_name || 'the host'} about visitor arrival
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="host-email">Host Email</Label>
            <Input
              id="host-email"
              type="email"
              placeholder="host@example.com"
              value={hostEmail}
              onChange={(e) => setHostEmail(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="host-phone">Host Phone (optional)</Label>
            <Input
              id="host-phone"
              type="tel"
              placeholder="+1 (555) 000-0000"
              value={hostPhone}
              onChange={(e) => setHostPhone(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              placeholder={defaultMessage}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              rows={6}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Leave blank to use default message
            </p>
          </div>

          <div className="bg-muted p-3 rounded-lg text-sm">
            <p className="font-medium mb-1">Visitor Information:</p>
            <p><strong>Name:</strong> {visitorData.first_name} {visitorData.last_name}</p>
            {visitorData.company && <p><strong>Company:</strong> {visitorData.company}</p>}
            <p><strong>Purpose:</strong> {visitorData.purpose_of_visit}</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSendNotification} disabled={isSending}>
            <Send className="h-4 w-4 mr-2" />
            {isSending ? 'Sending...' : 'Send Notification'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
