import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Star, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { managerReviewTask } from '../api/taskFeedbackApi';

interface ManagerReviewPanelProps {
  taskId: string;
  taskTitle: string;
  currentRating?: number;
  taskStatus?: string;
  onReviewComplete?: () => void;
}

export const ManagerReviewPanel: React.FC<ManagerReviewPanelProps> = ({
  taskId,
  taskTitle,
  currentRating,
  taskStatus,
  onReviewComplete,
}) => {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(currentRating || 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [message, setMessage] = useState('');
  const [confirmCompletion, setConfirmCompletion] = useState(false);

  const reviewMutation = useMutation({
    mutationFn: () =>
      managerReviewTask(taskId, {
        rating,
        message: message.trim() || undefined,
        confirmCompletion,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-feedback', taskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success(
        confirmCompletion
          ? 'Task marked as completed with review'
          : 'Review submitted successfully'
      );
      setMessage('');
      setConfirmCompletion(false);
      onReviewComplete?.();
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to submit review');
    },
  });

  const handleSubmit = () => {
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    reviewMutation.mutate();
  };

  const isCompleted = taskStatus === 'completed';

  return (
    <Card className="mt-4 border-purple-200 bg-purple-50/30">
      <CardHeader className="py-3 px-4">
        <CardTitle className="text-sm font-medium flex items-center gap-2 text-purple-800">
          <Star className="h-4 w-4" />
          Manager Review
        </CardTitle>
      </CardHeader>

      <CardContent className="pt-0 px-4 pb-4 space-y-4">
        {/* Current Rating Display */}
        {currentRating && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Current Rating:</span>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    'h-4 w-4',
                    star <= currentRating
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  )}
                />
              ))}
            </div>
          </div>
        )}

        {/* Rating Selection */}
        <div>
          <Label className="text-sm font-medium">Performance Rating</Label>
          <div className="flex items-center gap-1 mt-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-1 hover:scale-110 transition-transform"
              >
                <Star
                  className={cn(
                    'h-6 w-6 transition-colors',
                    star <= (hoverRating || rating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300 hover:text-yellow-200'
                  )}
                />
              </button>
            ))}
            <span className="ml-2 text-sm text-muted-foreground">
              {rating === 1 && 'Poor'}
              {rating === 2 && 'Below Average'}
              {rating === 3 && 'Average'}
              {rating === 4 && 'Good'}
              {rating === 5 && 'Excellent'}
            </span>
          </div>
        </div>

        {/* Review Message */}
        <div>
          <Label className="text-sm font-medium">Review Notes (Optional)</Label>
          <Textarea
            placeholder="Add feedback for the team member..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={2}
            className="mt-2 text-sm"
          />
        </div>

        {/* Confirm Completion Checkbox */}
        {!isCompleted && (
          <div className="flex items-center gap-2">
            <Checkbox
              id="confirm-completion"
              checked={confirmCompletion}
              onCheckedChange={(checked) => setConfirmCompletion(checked as boolean)}
            />
            <Label
              htmlFor="confirm-completion"
              className="text-sm font-medium cursor-pointer flex items-center gap-1"
            >
              <CheckCircle className="h-4 w-4 text-green-600" />
              Confirm task completion
            </Label>
          </div>
        )}

        {/* Submit Button */}
        <Button
          onClick={handleSubmit}
          disabled={rating === 0 || reviewMutation.isPending}
          className="w-full"
        >
          {reviewMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : null}
          {confirmCompletion ? 'Complete & Submit Review' : 'Submit Review'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default ManagerReviewPanel;
