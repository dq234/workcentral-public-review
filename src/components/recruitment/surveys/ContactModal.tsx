import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useTalentSolutionsSurveys } from '@/hooks/recruitment/useTalentSolutionsSurveys';
import { Mail, Phone, Calendar, MessageSquare } from 'lucide-react';

interface ContactModalProps {
  survey: any;
  open: boolean;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({
  survey,
  open,
  onClose,
}) => {
  const { toast } = useToast();
  const { addContactHistory } = useTalentSolutionsSurveys();
  const [contactType, setContactType] = useState('email');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!notes.trim()) {
      toast({
        title: "Error",
        description: "Please add notes about this contact",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      await addContactHistory(survey.id, {
        type: contactType,
        notes: notes.trim(),
        method: contactType
      });

      toast({
        title: "Success",
        description: "Contact history updated successfully",
      });
      
      setNotes('');
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update contact history",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const contactTemplates = {
    email: "Hi [Name],\n\nThank you for your interest in our talent solutions. I'd love to discuss your hiring needs for the [Position] role at [Company].\n\nWould you be available for a brief call this week to explore how we can help you find the perfect candidate?\n\nBest regards,\n[Your Name]",
    phone: "Called [Name] regarding their talent solutions inquiry for [Position] at [Company]. Discussed their immediate hiring needs and timeline.",
    meeting: "Scheduled meeting with [Name] to discuss their talent acquisition strategy for [Company]. Will review their requirements for [Position] and present our solutions.",
    follow_up: "Following up on our previous conversation about the [Position] role. Providing additional information about our recruitment process and timeline."
  };

  const getTemplate = () => {
    const template = contactTemplates[contactType as keyof typeof contactTemplates] || '';
    return template
      .replace(/\[Name\]/g, survey.survey_data?.contactName || 'there')
      .replace(/\[Position\]/g, survey.survey_data?.positionTitle || 'position')
      .replace(/\[Company\]/g, survey.survey_data?.companyName || 'your company');
  };

  const useTemplate = () => {
    setNotes(getTemplate());
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Contact Lead - {survey.email}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Contact Info */}
          <Card className="bg-muted/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span>{survey.email}</span>
                </div>
                {survey.survey_data?.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    <span>{survey.survey_data.phone}</span>
                  </div>
                )}
                <div>
                  <strong>Contact:</strong> {survey.survey_data?.contactName || 'Not provided'}
                </div>
                <div>
                  <strong>Company:</strong> {survey.survey_data?.companyName || 'Not provided'}
                </div>
                <div>
                  <strong>Position:</strong> {survey.survey_data?.positionTitle || 'Not provided'}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Type */}
          <div>
            <Label htmlFor="contactType">Contact Method</Label>
            <Select value={contactType} onValueChange={setContactType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="phone">Phone Call</SelectItem>
                <SelectItem value="meeting">Meeting Scheduled</SelectItem>
                <SelectItem value="follow_up">Follow-up</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Notes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label htmlFor="notes">Contact Notes</Label>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={useTemplate}
              >
                Use Template
              </Button>
            </div>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this contact..."
              rows={8}
            />
          </div>

          {/* Previous Contact History */}
          {survey.contact_history && survey.contact_history.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Previous Contacts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-32 overflow-y-auto">
                  {survey.contact_history.map((contact: any, index: number) => (
                    <div key={index} className="text-sm border-l-2 border-gray-200 pl-3">
                      <div className="flex items-center justify-between">
                        <span className="font-medium capitalize">{contact.type}</span>
                        <span className="text-muted-foreground">
                          {new Date(contact.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-muted-foreground mt-1">{contact.notes}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={loading || !notes.trim()}>
              {loading ? 'Adding...' : 'Add Contact Record'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};