import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { PipelineCandidate } from '@/hooks/recruitment/usePipelineCandidates';

interface AddNoteDialogProps {
  candidate: PipelineCandidate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const AddNoteDialog: React.FC<AddNoteDialogProps> = ({
  candidate,
  open,
  onOpenChange,
  onSuccess
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [noteType, setNoteType] = useState<string>('general');
  const [noteContent, setNoteContent] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!candidate || !noteContent.trim()) {
      toast.error('Please enter a note');
      return;
    }

    setIsLoading(true);

    try {
      // Update notes directly on the candidate record
      const existingNotes = candidate.notes || '';
      const timestamp = new Date().toISOString();
      const formattedNote = `[${noteType.toUpperCase()}] ${timestamp}\n${noteContent.trim()}\n\n`;
      const updatedNotes = formattedNote + existingNotes;

      const { error } = await supabase
        .from('recruitment_candidates')
        .update({ 
          notes: updatedNotes,
          updated_at: new Date().toISOString()
        })
        .eq('id', candidate.id);

      if (error) throw error;

      toast.success('Note added successfully');
      onSuccess();
      
      // Reset form
      setNoteType('general');
      setNoteContent('');
    } catch (error: any) {
      console.error('Error adding note:', error);
      toast.error('Failed to add note');
    } finally {
      setIsLoading(false);
    }
  };

  if (!candidate) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Note</DialogTitle>
          <DialogDescription>
            Add a note for {candidate.first_name} {candidate.last_name}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Note Type</Label>
            <Select value={noteType} onValueChange={setNoteType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general">General</SelectItem>
                <SelectItem value="interview_feedback">Interview Feedback</SelectItem>
                <SelectItem value="skills_assessment">Skills Assessment</SelectItem>
                <SelectItem value="reference_check">Reference Check</SelectItem>
                <SelectItem value="offer_discussion">Offer Discussion</SelectItem>
                <SelectItem value="concern">Concern</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Note</Label>
            <Textarea
              id="note"
              placeholder="Enter your note here..."
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              rows={5}
              className="resize-none"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || !noteContent.trim()}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add Note
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddNoteDialog;
