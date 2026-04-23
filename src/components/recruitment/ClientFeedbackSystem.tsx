import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Star, MessageSquare, Send, ThumbsUp, ThumbsDown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

interface FeedbackRequest {
  id: string;
  feedback_type: string;
  client_project_id: string;
  request_data: any;
  response_data: any;
  status: string;
  sent_at: string;
  completed_at: string;
  expires_at: string;
  created_at: string;
}

interface ClientFeedbackSystemProps {
  projectId: string;
}

export const ClientFeedbackSystem: React.FC<ClientFeedbackSystemProps> = ({ projectId }) => {
  const [feedbackRequests, setFeedbackRequests] = useState<FeedbackRequest[]>([]);
  const [activeFeedback, setActiveFeedback] = useState<FeedbackRequest | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadFeedbackRequests();
  }, [projectId]);

  const loadFeedbackRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('client_feedback_requests')
        .select('*')
        .eq('client_project_id', projectId)
        .order('sent_at', { ascending: false });

      if (error) throw error;
      setFeedbackRequests(data || []);
    } catch (error: any) {
      console.error('Error loading feedback requests:', error);
      toast.error('Failed to load feedback requests');
    } finally {
      setLoading(false);
    }
  };

  const submitFeedback = async (feedbackId: string) => {
    if (rating === 0) {
      toast.error('Please provide a rating');
      return;
    }

    setSubmitting(true);
    try {
      const responseData = {
        rating,
        comment: comment.trim(),
        submitted_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('client_feedback_requests')
        .update({
          status: 'completed',
          response_data: responseData
        })
        .eq('id', feedbackId);

      if (error) throw error;

      toast.success('Feedback submitted successfully');
      
      // Reset form
      setRating(0);
      setComment('');
      setActiveFeedback(null);
      
      // Reload feedback requests
      loadFeedbackRequests();
    } catch (error: any) {
      console.error('Error submitting feedback:', error);
      toast.error('Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'completed': return 'bg-green-500';
      case 'expired': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getFeedbackTypeIcon = (type: string) => {
    switch (type) {
      case 'candidate_rating':
        return <Star className="h-4 w-4" />;
      case 'interview_feedback':
        return <MessageSquare className="h-4 w-4" />;
      case 'service_feedback':
        return <ThumbsUp className="h-4 w-4" />;
      default:
        return <MessageSquare className="h-4 w-4" />;
    }
  };

  const renderStarRating = (currentRating: number, onRatingChange: (rating: number) => void, readonly = false) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={readonly}
            onClick={() => !readonly && onRatingChange(star)}
            className={`${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'} transition-transform`}
          >
            <Star
              className={`h-6 w-6 ${
                star <= currentRating 
                  ? 'text-yellow-400 fill-yellow-400' 
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Feedback Requests List */}
      <div className="space-y-4">
        {feedbackRequests.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center">
                <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Feedback Requests</h3>
                <p className="text-muted-foreground">You'll receive feedback requests as your project progresses.</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          feedbackRequests.map((request) => (
            <Card key={request.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    {getFeedbackTypeIcon(request.feedback_type)}
                    <div>
                        <CardTitle className="text-lg">{request.request_data?.title || 'Feedback Request'}</CardTitle>
                        <CardDescription>{request.request_data?.description || 'Please provide your feedback'}</CardDescription>
                    </div>
                  </div>
                  <Badge className={`${getStatusColor(request.status)} text-white`}>
                    {request.status}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent>
                {request.status === 'completed' && request.response_data ? (
                  // Show submitted feedback
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Your Rating:</span>
                      {renderStarRating(request.response_data.rating, () => {}, true)}
                    </div>
                    {request.response_data.comment && (
                      <div>
                        <span className="text-sm font-medium">Your Comment:</span>
                        <p className="text-sm text-muted-foreground mt-1">{request.response_data.comment}</p>
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground">
                      Submitted {formatDistanceToNow(new Date(request.response_data.submitted_at), { addSuffix: true })}
                    </div>
                  </div>
                ) : request.status === 'pending' ? (
                  // Show feedback form
                  activeFeedback?.id === request.id ? (
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">Rating *</label>
                        <div className="mt-2">
                          {renderStarRating(rating, setRating)}
                        </div>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium">Additional Comments</label>
                        <Textarea
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="Share your thoughts about the candidate or our service..."
                          className="mt-2"
                          rows={4}
                        />
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          onClick={() => submitFeedback(request.id)}
                          disabled={submitting || rating === 0}
                          className="flex items-center gap-2"
                        >
                          <Send className="h-4 w-4" />
                          {submitting ? 'Submitting...' : 'Submit Feedback'}
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => {
                            setActiveFeedback(null);
                            setRating(0);
                            setComment('');
                          }}
                          disabled={submitting}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        Sent {formatDistanceToNow(new Date(request.sent_at), { addSuffix: true })}
                      </div>
                      <Button 
                        size="sm" 
                        onClick={() => setActiveFeedback(request)}
                        className="flex items-center gap-2"
                      >
                        <MessageSquare className="h-4 w-4" />
                        Provide Feedback
                      </Button>
                    </div>
                  )
                ) : (
                  <div className="text-sm text-muted-foreground">
                    Request expired on {formatDistanceToNow(new Date(request.sent_at), { addSuffix: true })}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};