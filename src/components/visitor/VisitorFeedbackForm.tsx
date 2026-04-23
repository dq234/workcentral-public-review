import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Star, Send, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { recordVisitorFeedback } from '@/services/visitorConsolidationService';
import { useToast } from '@/hooks/use-toast';

interface VisitorFeedbackFormProps {
  visitId: string;
  visitorName?: string;
  onComplete?: () => void;
}

const RatingStars: React.FC<{
  value: number;
  onChange: (value: number) => void;
  label: string;
}> = ({ value, onChange, label }) => {
  const [hoverValue, setHoverValue] = useState(0);

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            onMouseEnter={() => setHoverValue(star)}
            onMouseLeave={() => setHoverValue(0)}
            className="p-1 transition-transform hover:scale-110"
          >
            <Star
              className={`h-8 w-8 transition-colors ${
                star <= (hoverValue || value)
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export const VisitorFeedbackForm: React.FC<VisitorFeedbackFormProps> = ({
  visitId,
  visitorName,
  onComplete
}) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [ratings, setRatings] = useState({
    overall: 0,
    checkinSpeed: 0,
    staffHelpfulness: 0,
    facility: 0
  });
  const [comments, setComments] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (ratings.overall === 0) {
      toast({
        title: "Rating Required",
        description: "Please provide an overall rating for your visit.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const success = await recordVisitorFeedback(visitId, {
        overallRating: ratings.overall,
        checkinSpeedRating: ratings.checkinSpeed || undefined,
        staffHelpfulnessRating: ratings.staffHelpfulness || undefined,
        facilityRating: ratings.facility || undefined,
        comments: comments.trim() || undefined
      });

      if (success) {
        setIsSubmitted(true);
        toast({
          title: "Thank You!",
          description: "Your feedback has been submitted successfully."
        });
        onComplete?.();
      } else {
        throw new Error('Failed to submit feedback');
      }
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: "Unable to submit your feedback. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <Card className="max-w-lg mx-auto">
        <CardContent className="py-12">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="text-center space-y-4"
          >
            <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-green-600">Thank You!</h2>
            <p className="text-muted-foreground">
              Your feedback helps us improve our visitor experience.
            </p>
          </motion.div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-lg mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="h-5 w-5 text-yellow-500" />
          Rate Your Visit
        </CardTitle>
        <CardDescription>
          {visitorName ? `Hi ${visitorName}! ` : ''}
          We'd love to hear about your experience today.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <RatingStars
            label="Overall Experience *"
            value={ratings.overall}
            onChange={(value) => setRatings(prev => ({ ...prev, overall: value }))}
          />

          <RatingStars
            label="Check-in Speed"
            value={ratings.checkinSpeed}
            onChange={(value) => setRatings(prev => ({ ...prev, checkinSpeed: value }))}
          />

          <RatingStars
            label="Staff Helpfulness"
            value={ratings.staffHelpfulness}
            onChange={(value) => setRatings(prev => ({ ...prev, staffHelpfulness: value }))}
          />

          <RatingStars
            label="Facility Quality"
            value={ratings.facility}
            onChange={(value) => setRatings(prev => ({ ...prev, facility: value }))}
          />

          <div className="space-y-2">
            <Label htmlFor="comments">Additional Comments</Label>
            <Textarea
              id="comments"
              placeholder="Share any additional thoughts or suggestions..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={4}
            />
          </div>

          <Button 
            type="submit" 
            className="w-full"
            disabled={isSubmitting || ratings.overall === 0}
          >
            {isSubmitting ? (
              <>
                <span className="animate-spin mr-2">⏳</span>
                Submitting...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Submit Feedback
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default VisitorFeedbackForm;
