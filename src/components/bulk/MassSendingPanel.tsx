import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Send, Upload, FileText, Mail, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMassSending } from '@/hooks/bulk/useMassSending';

interface Recipient {
  id: string;
  name: string;
  email: string;
  phone?: string;
  type: 'contact' | 'lead' | 'customer';
}

const MassSendingPanel: React.FC = () => {
  const { toast } = useToast();
  const { 
    sendBulkEmails, 
    sendBulkSMS, 
    isLoading, 
    progress,
    batchStatus 
  } = useMassSending();

  const [sendMethod, setSendMethod] = useState<'email' | 'sms'>('email');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [selectedRecipients, setSelectedRecipients] = useState<Recipient[]>([]);
  const [recipientList, setRecipientList] = useState('');

  // Recipients populated from contacts/leads database
  const availableRecipients: Recipient[] = [];

  const handleRecipientToggle = (recipient: Recipient, checked: boolean) => {
    if (checked) {
      setSelectedRecipients(prev => [...prev, recipient]);
    } else {
      setSelectedRecipients(prev => prev.filter(r => r.id !== recipient.id));
    }
  };

  const handleMassSend = async () => {
    if (!subject || !message || selectedRecipients.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields and select recipients",
        variant: "destructive"
      });
      return;
    }

    try {
      if (sendMethod === 'email') {
        await sendBulkEmails({
          subject,
          message,
          recipients: selectedRecipients.map(r => ({ email: r.email, name: r.name }))
        });
      } else {
        await sendBulkSMS({
          message,
          recipients: selectedRecipients.map(r => ({ phone: r.phone!, name: r.name }))
        });
      }

      toast({
        title: "Bulk Send Started",
        description: `${sendMethod.toUpperCase()} sending initiated for ${selectedRecipients.length} recipients`
      });
    } catch (error) {
      toast({
        title: "Send Failed",
        description: "Failed to initiate bulk sending operation",
        variant: "destructive"
      });
    }
  };

  const parseBulkRecipients = () => {
    const lines = recipientList.split('\n').filter(line => line.trim());
    const newRecipients: Recipient[] = [];
    
    lines.forEach((line, index) => {
      const parts = line.split(',').map(p => p.trim());
      if (parts.length >= 2) {
        newRecipients.push({
          id: `bulk-${index}`,
          name: parts[0],
          email: parts[1],
          phone: parts[2] || '',
          type: 'contact'
        });
      }
    });
    
    setSelectedRecipients(newRecipients);
    setRecipientList('');
    
    toast({
      title: "Recipients Imported",
      description: `${newRecipients.length} recipients added from bulk list`
    });
  };

  return (
    <div className="space-y-6">
      {/* Send Method Selection */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Send Method
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={sendMethod} onValueChange={(value: 'email' | 'sms') => setSendMethod(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="sms">SMS</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Bulk Import
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Name, Email, Phone (one per line)"
              value={recipientList}
              onChange={(e) => setRecipientList(e.target.value)}
              rows={3}
            />
            <Button onClick={parseBulkRecipients} variant="outline" size="sm">
              Import Recipients
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Message Composition */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Message Composition
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {sendMethod === 'email' && (
            <div>
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Enter email subject"
              />
            </div>
          )}
          
          <div>
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={sendMethod === 'email' ? "Enter email content" : "Enter SMS message"}
              rows={6}
            />
          </div>
        </CardContent>
      </Card>

      {/* Recipient Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Recipients ({selectedRecipients.length} selected)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {availableRecipients.map((recipient) => (
              <div key={recipient.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                <Checkbox
                  checked={selectedRecipients.some(r => r.id === recipient.id)}
                  onCheckedChange={(checked) => handleRecipientToggle(recipient, checked as boolean)}
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{recipient.name}</span>
                    <Badge variant="outline">{recipient.type}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {recipient.email} {recipient.phone && ` • ${recipient.phone}`}
                  </div>
                </div>
              </div>
            ))}
            
            {selectedRecipients.filter(r => r.id.startsWith('bulk-')).map((recipient) => (
              <div key={recipient.id} className="flex items-center space-x-3 p-3 border rounded-lg bg-muted/50">
                <Checkbox checked disabled />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{recipient.name}</span>
                    <Badge variant="secondary">Imported</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {recipient.email} {recipient.phone && ` • ${recipient.phone}`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Progress and Send */}
      {isLoading && (
        <Card>
          <CardHeader>
            <CardTitle>Sending Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={progress} className="w-full" />
            <div className="text-sm text-muted-foreground">
              {batchStatus} - {progress}% complete
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end">
        <Button 
          onClick={handleMassSend} 
          disabled={isLoading || selectedRecipients.length === 0}
          className="flex items-center gap-2"
        >
          <Send className="h-4 w-4" />
          Send to {selectedRecipients.length} Recipients
        </Button>
      </div>
    </div>
  );
};

export default MassSendingPanel;