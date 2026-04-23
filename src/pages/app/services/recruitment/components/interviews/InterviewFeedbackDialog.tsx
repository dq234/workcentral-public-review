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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Loader2, Star } from 'lucide-react';
import { RecruitmentInterview } from '@/hooks/recruitment/useRecruitmentInterviews';
import { cn } from '@/lib/utils';

interface InterviewFeedbackDialogProps {
  interview: RecruitmentInterview | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (interviewId: string, feedback: {
    candidate_feedback?: string;
    rating?: number;
    recommendation?: string;
    interview_notes?: string;
  }) => Promise<void>;
}

const InterviewFeedbackDialog: React.FC<InterviewFeedbackDialogProps> = ({
  interview,
  open,
  onOpenChange,
  onSubmit
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [rating, setRating] = useState<number>(0);
  const [recommendation, setRecommendation] = useState<string>('');
  const [feedback, setFeedback] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (interview) {
      setRating(interview.rating || 0);
      setRecommendation(interview.recommendation || '');
      setFeedback(interview.candidate_feedback || '');
      setNotes(interview.interview_notes || '');
    }
  }, [interview]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interview) return;

    setIsLoading(true);
    try {
      await onSubmit(interview.id, {
        rating: rating || undefined,
        recommendation: recommendation || undefined,
        candidate_feedback: feedback || undefined,
        interview_notes: notes || undefined
      });
      onOpenChange(false);
    } finally {
      setIsLoading(false);
    }
  };

  if (!interview) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Interview Feedback</DialogTitle>
          <DialogDescription>
            Provide feedback for {interview.candidate?.first_name} {interview.candidate?.last_name}'s interview
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Overall Rating</Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="p-1 hover:scale-110 transition-transform"
                  onClick={() => setRating(star)}
                >
                  <Star
                    className={cn(
                      "h-8 w-8 transition-colors",
                      star <= rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted-foreground hover:text-yellow-400"
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Recommendation</Label>
            <Select value={recommendation} onValueChange={setRecommendation}>
              <SelectTrigger>
                <SelectValue placeholder="Select recommendation" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="strong_yes">Strong Yes - Definitely Hire</SelectItem>
                <SelectItem value="yes">Yes - Recommend Hiring</SelectItem>
                <SelectItem value="maybe">Maybe - Need More Information</SelectItem>
                <SelectItem value="no">No - Do Not Recommend</SelectItem>
                <SelectItem value="strong_no">Strong No - Definitely Do Not Hire</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="feedback">Candidate Feedback</Label>
            <Textarea
              id="feedback"
              placeholder="Overall impression, strengths, areas for improvement..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Internal Notes</Label>
            <Textarea
              id="notes"
              placeholder="Notes for internal team only..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Feedback
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default InterviewFeedbackDialog;
