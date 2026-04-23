import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Star, 
  ThumbsUp, 
  ThumbsDown, 
  Users, 
  MapPin, 
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

type ServiceType = 
  | 'workspace_booking' 
  | 'training_services' 
  | 'recruitment_services'
  | 'private_office' 
  | 'shared_spaces' 
  | 'virtual_office' 
  | 'meeting_rooms'
  | 'business_formation' 
  | 'digital_tools' 
  | 'general_inquiry';

type FeedbackStage = 
  | 'post_inquiry' 
  | 'post_booking' 
  | 'post_service' 
  | 'follow_up'
  | 'complaint_resolution' 
  | 'retention_check';

interface UnifiedServiceFeedbackProps {
  serviceType: ServiceType;
  serviceId?: string;
  locationId?: string;
  feedbackStage?: FeedbackStage;
  onSubmissionComplete?: () => void;
}

interface FeedbackData {
  overall_rating: number;
  service_rating: number;
  staff_rating: number;
  facility_rating: number;
  value_rating: number;
  likelihood_recommend: number;
  likelihood_return: number;
  positive_feedback: string;
  improvement_suggestions: string;
  complaint_details: string;
  feedback_data: Record<string, any>;
}

const initialFeedbackData: FeedbackData = {
  overall_rating: 0,
  service_rating: 0,
  staff_rating: 0,
  facility_rating: 0,
  value_rating: 0,
  likelihood_recommend: 0,
  likelihood_return: 0,
  positive_feedback: '',
  improvement_suggestions: '',
  complaint_details: '',
  feedback_data: {}
};

// Service-specific questions configuration
const serviceQuestions = {
  workspace_booking: {
    title: 'Workspace Booking Experience',
    specificQuestions: [
      { key: 'booking_ease', label: 'How easy was the booking process?', type: 'rating' },
      { key: 'space_availability', label: 'Were your preferred spaces available?', type: 'boolean' },
      { key: 'amenities_satisfaction', label: 'Rate the workspace amenities', type: 'rating' },
      { key: 'check_in_process', label: 'How smooth was the check-in process?', type: 'rating' }
    ]
  },
  training_services: {
    title: 'Training Services Experience',
    specificQuestions: [
      { key: 'content_quality', label: 'Rate the training content quality', type: 'rating' },
      { key: 'instructor_effectiveness', label: 'How effective was the instructor?', type: 'rating' },
      { key: 'training_duration', label: 'Was the training duration appropriate?', type: 'select', options: ['Too short', 'Just right', 'Too long'] },
      { key: 'practical_application', label: 'Rate the practical applicability', type: 'rating' }
    ]
  },
  recruitment_services: {
    title: 'Recruitment Services Experience',
    specificQuestions: [
      { key: 'candidate_quality', label: 'Rate the quality of candidates provided', type: 'rating' },
      { key: 'response_time', label: 'How quick was our response time?', type: 'rating' },
      { key: 'process_transparency', label: 'Rate the transparency of our process', type: 'rating' },
      { key: 'placement_success', label: 'Did we successfully fill your position?', type: 'boolean' }
    ]
  },
  private_office: {
    title: 'Private Office Experience',
    specificQuestions: [
      { key: 'office_size', label: 'Is the office size adequate for your needs?', type: 'boolean' },
      { key: 'privacy_level', label: 'Rate the privacy level', type: 'rating' },
      { key: 'furniture_quality', label: 'Rate the furniture quality', type: 'rating' },
      { key: 'noise_level', label: 'How would you rate the noise level?', type: 'rating' }
    ]
  },
  shared_spaces: {
    title: 'Shared Spaces Experience',
    specificQuestions: [
      { key: 'community_atmosphere', label: 'Rate the community atmosphere', type: 'rating' },
      { key: 'networking_opportunities', label: 'Were there good networking opportunities?', type: 'boolean' },
      { key: 'space_cleanliness', label: 'Rate the cleanliness of shared areas', type: 'rating' },
      { key: 'desk_availability', label: 'Were desks available when needed?', type: 'boolean' }
    ]
  }
};

const UnifiedServiceFeedback: React.FC<UnifiedServiceFeedbackProps> = ({
  serviceType,
  serviceId,
  locationId,
  feedbackStage = 'post_service',
  onSubmissionComplete
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [feedbackData, setFeedbackData] = useState<FeedbackData>(initialFeedbackData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const totalSteps = 4;
  const serviceConfig = serviceQuestions[serviceType] || serviceQuestions.workspace_booking;

  const handleRatingChange = (field: keyof FeedbackData, value: number) => {
    setFeedbackData(prev => ({ ...prev, [field]: value }));
  };

  const handleTextChange = (field: keyof FeedbackData, value: string) => {
    setFeedbackData(prev => ({ ...prev, [field]: value }));
  };

  const handleSpecificQuestionChange = (key: string, value: any) => {
    setFeedbackData(prev => ({
      ...prev,
      feedback_data: { ...prev.feedback_data, [key]: value }
    }));
  };

  const renderStarRating = (value: number, onChange: (value: number) => void) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className="focus:outline-none"
        >
          <Star 
            className={`h-6 w-6 ${
              star <= value 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-gray-300'
            }`}
          />
        </button>
      ))}
    </div>
  );

  const renderNPSRating = (value: number, onChange: (value: number) => void) => (
    <div className="flex gap-1 flex-wrap">
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
        <button
          key={score}
          type="button"
          onClick={() => onChange(score)}
          className={`w-8 h-8 rounded text-sm font-medium border ${
            score === value
              ? 'bg-primary text-primary-foreground border-primary'
              : 'bg-background border-border hover:bg-muted'
          }`}
        >
          {score}
        </button>
      ))}
    </div>
  );

  const renderSpecificQuestions = () => (
    <div className="space-y-6">
      {serviceConfig.specificQuestions.map((question) => (
        <div key={question.key} className="space-y-2">
          <Label>{question.label}</Label>
          {question.type === 'rating' && (
            renderStarRating(
              feedbackData.feedback_data[question.key] || 0,
              (value) => handleSpecificQuestionChange(question.key, value)
            )
          )}
          {question.type === 'boolean' && (
            <RadioGroup 
              value={feedbackData.feedback_data[question.key] || ''}
              onValueChange={(value) => handleSpecificQuestionChange(question.key, value)}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yes" id={`${question.key}-yes`} />
                <Label htmlFor={`${question.key}-yes`}>Yes</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no" id={`${question.key}-no`} />
                <Label htmlFor={`${question.key}-no`}>No</Label>
              </div>
            </RadioGroup>
          )}
          {question.type === 'select' && question.options && (
            <Select 
              value={feedbackData.feedback_data[question.key] || ''}
              onValueChange={(value) => handleSpecificQuestionChange(question.key, value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an option" />
              </SelectTrigger>
              <SelectContent>
                {question.options.map((option) => (
                  <SelectItem key={option} value={option}>{option}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      ))}
    </div>
  );

  const submitFeedback = async () => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('service_feedback')
        .insert({
          service_type: serviceType,
          service_id: serviceId,
          location_id: locationId,
          feedback_stage: feedbackStage,
          ...feedbackData
        });

      if (error) throw error;

      toast.success('Thank you for your feedback!');
      setSubmitted(true);
      onSubmissionComplete?.();
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error('Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Thank You!</h2>
          <p className="text-muted-foreground mb-4">
            Your feedback has been submitted successfully. We appreciate your time and input.
          </p>
          <Badge variant="secondary">Feedback ID: {Date.now()}</Badge>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{serviceConfig.title}</CardTitle>
          <Badge variant="outline">{currentStep} of {totalSteps}</Badge>
        </div>
        <Progress value={(currentStep / totalSteps) * 100} className="w-full" />
      </CardHeader>
      <CardContent className="space-y-6">
        {currentStep === 1 && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Overall Experience</h3>
            
            <div className="space-y-4">
              <div>
                <Label>Overall Rating</Label>
                {renderStarRating(feedbackData.overall_rating, (value) => handleRatingChange('overall_rating', value))}
              </div>

              <div>
                <Label>Service Quality</Label>
                {renderStarRating(feedbackData.service_rating, (value) => handleRatingChange('service_rating', value))}
              </div>

              <div>
                <Label>Staff Performance</Label>
                {renderStarRating(feedbackData.staff_rating, (value) => handleRatingChange('staff_rating', value))}
              </div>

              <div>
                <Label>Facility/Environment</Label>
                {renderStarRating(feedbackData.facility_rating, (value) => handleRatingChange('facility_rating', value))}
              </div>

              <div>
                <Label>Value for Money</Label>
                {renderStarRating(feedbackData.value_rating, (value) => handleRatingChange('value_rating', value))}
              </div>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Service-Specific Questions</h3>
            {renderSpecificQuestions()}
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Recommendations</h3>
            
            <div className="space-y-4">
              <div>
                <Label>How likely are you to recommend us? (0-10)</Label>
                <p className="text-sm text-muted-foreground mb-2">0 = Not at all likely, 10 = Extremely likely</p>
                {renderNPSRating(feedbackData.likelihood_recommend, (value) => handleRatingChange('likelihood_recommend', value))}
              </div>

              <div>
                <Label>How likely are you to use our services again? (0-10)</Label>
                {renderNPSRating(feedbackData.likelihood_return, (value) => handleRatingChange('likelihood_return', value))}
              </div>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Additional Comments</h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="positive">What did you like most about our service?</Label>
                <Textarea
                  id="positive"
                  value={feedbackData.positive_feedback}
                  onChange={(e) => handleTextChange('positive_feedback', e.target.value)}
                  placeholder="Tell us what we did well..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="improvements">How can we improve?</Label>
                <Textarea
                  id="improvements"
                  value={feedbackData.improvement_suggestions}
                  onChange={(e) => handleTextChange('improvement_suggestions', e.target.value)}
                  placeholder="Share your suggestions for improvement..."
                  rows={3}
                />
              </div>

              {feedbackStage === 'complaint_resolution' && (
                <div>
                  <Label htmlFor="complaint">Complaint Details</Label>
                  <Textarea
                    id="complaint"
                    value={feedbackData.complaint_details}
                    onChange={(e) => handleTextChange('complaint_details', e.target.value)}
                    placeholder="Please provide details about your complaint..."
                    rows={4}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-between pt-6 border-t">
          <Button 
            variant="outline" 
            onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
          >
            Previous
          </Button>
          
          {currentStep < totalSteps ? (
            <Button 
              onClick={() => setCurrentStep(prev => prev + 1)}
              disabled={
                currentStep === 1 && feedbackData.overall_rating === 0 ||
                currentStep === 3 && feedbackData.likelihood_recommend === 0
              }
            >
              Next
            </Button>
          ) : (
            <Button 
              onClick={submitFeedback}
              disabled={isSubmitting || feedbackData.overall_rating === 0}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default UnifiedServiceFeedback;