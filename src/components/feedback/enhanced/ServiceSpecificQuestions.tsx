import React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Slider } from '@/components/ui/slider';
import { motion } from 'framer-motion';
import { 
  Building2, 
  GraduationCap, 
  Users, 
  Briefcase, 
  Video, 
  Scale, 
  Monitor,
  Clock,
  Target,
  CheckCircle,
  Star,
  ArrowRight,
  ArrowLeft,
  MapPin
} from 'lucide-react';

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

interface ServiceSpecificQuestionsProps {
  serviceType: ServiceType;
  feedbackStage: FeedbackStage;
  feedbackData: any;
  locationId?: string;
  onDataChange: (field: string, value: any) => void;
  onSpecificDataChange: (key: string, value: any) => void;
  onNext: () => void;
  onPrevious: () => void;
}

// Service-specific question configurations
const serviceQuestionConfigs = {
  workspace_booking: {
    icon: Building2,
    color: 'blue',
    questions: {
      post_inquiry: [
        {
          id: 'booking_clarity',
          type: 'slider',
          label: 'How clear was the booking process information?',
          description: 'Rate the clarity of space descriptions, pricing, and availability',
          min: 1, max: 10
        },
        {
          id: 'space_suitability',
          type: 'radio',
          label: 'How well do our spaces match your business needs?',
          options: [
            { value: 'perfect_match', label: 'Perfect match for my business requirements' },
            { value: 'good_fit', label: 'Good fit with minor adjustments needed' },
            { value: 'adequate', label: 'Adequate but not ideal for my needs' },
            { value: 'poor_fit', label: 'Doesn\'t quite match what I\'m looking for' }
          ]
        }
      ],
      post_booking: [
        {
          id: 'booking_experience',
          type: 'slider',
          label: 'How smooth was the booking experience?',
          description: 'Rate the ease of booking, payment process, and confirmation',
          min: 1, max: 10
        },
        {
          id: 'expectation_clarity',
          type: 'textarea',
          label: 'Were your expectations clearly set for the workspace experience?',
          placeholder: 'Share any concerns or excitement about your upcoming workspace experience...'
        }
      ],
      post_service: [
        {
          id: 'productivity_impact',
          type: 'slider',
          label: 'How much did the workspace boost your productivity?',
          description: 'Rate the impact on your work efficiency and focus',
          min: 1, max: 10
        },
        {
          id: 'space_quality',
          type: 'slider',
          label: 'Rate the quality of the workspace facilities',
          description: 'Consider Wi-Fi, furniture, lighting, and overall comfort',
          min: 1, max: 10
        },
        {
          id: 'business_meetings',
          type: 'radio',
          label: 'How suitable was the space for your business activities?',
          options: [
            { value: 'excellent', label: 'Excellent - enhanced my professional image' },
            { value: 'good', label: 'Good - met all my business needs' },
            { value: 'adequate', label: 'Adequate - functional but basic' },
            { value: 'poor', label: 'Poor - limited my business effectiveness' }
          ]
        },
        {
          id: 'client_impression',
          type: 'textarea',
          label: 'How did clients/colleagues react to the workspace?',
          placeholder: 'Share feedback from clients or team members about the space...'
        }
      ]
    }
  },

  training_services: {
    icon: GraduationCap,
    color: 'green',
    questions: {
      post_inquiry: [
        {
          id: 'training_relevance',
          type: 'slider',
          label: 'How relevant is this training to your business goals?',
          description: 'Rate how well the training aligns with your objectives',
          min: 1, max: 10
        },
        {
          id: 'skill_gap',
          type: 'textarea',
          label: 'What specific skills are you hoping to develop?',
          placeholder: 'Describe the business challenges this training should help you solve...'
        }
      ],
      post_service: [
        {
          id: 'skill_acquisition',
          type: 'slider',
          label: 'How effectively did you acquire new skills?',
          description: 'Rate your confidence in applying what you learned',
          min: 1, max: 10
        },
        {
          id: 'business_application',
          type: 'radio',
          label: 'How quickly can you apply these skills to your business?',
          options: [
            { value: 'immediate', label: 'Immediately - already implementing' },
            { value: 'days', label: 'Within days - planning implementation' },
            { value: 'weeks', label: 'Within weeks - need to prepare systems' },
            { value: 'months', label: 'Within months - requires major changes' }
          ]
        },
        {
          id: 'revenue_impact',
          type: 'select',
          label: 'Expected revenue impact from these new skills',
          options: [
            { value: 'none', label: 'No direct revenue impact expected' },
            { value: 'minimal', label: 'Minimal impact (less than 5% increase)' },
            { value: 'moderate', label: 'Moderate impact (5-15% increase)' },
            { value: 'significant', label: 'Significant impact (15-30% increase)' },
            { value: 'major', label: 'Major impact (30%+ increase)' }
          ]
        },
        {
          id: 'career_advancement',
          type: 'textarea',
          label: 'How will this training advance your career or business?',
          placeholder: 'Share specific ways this training will help you grow professionally...'
        }
      ]
    }
  },

  recruitment_services: {
    icon: Users,
    color: 'purple',
    questions: {
      post_inquiry: [
        {
          id: 'hiring_urgency',
          type: 'radio',
          label: 'How urgent is your hiring need?',
          options: [
            { value: 'immediate', label: 'Immediate - business is suffering without this hire' },
            { value: 'soon', label: 'Within 2-4 weeks - planned growth' },
            { value: 'flexible', label: 'Flexible timeline - finding the right fit' },
            { value: 'exploratory', label: 'Just exploring options for future needs' }
          ]
        },
        {
          id: 'role_criticality',
          type: 'slider',
          label: 'How critical is this role to your business success?',
          description: 'Rate the importance of this position to your operations',
          min: 1, max: 10
        }
      ],
      post_service: [
        {
          id: 'candidate_quality',
          type: 'slider',
          label: 'Rate the quality of candidates presented',
          description: 'Consider skills, experience, and cultural fit',
          min: 1, max: 10
        },
        {
          id: 'hiring_success',
          type: 'radio',
          label: 'What was the outcome of our recruitment service?',
          options: [
            { value: 'hired_excellent', label: 'Hired an excellent candidate who exceeded expectations' },
            { value: 'hired_good', label: 'Hired a good candidate who meets requirements' },
            { value: 'hired_adequate', label: 'Hired an adequate candidate with some compromises' },
            { value: 'no_hire', label: 'Didn\'t hire anyone - candidates didn\'t meet standards' }
          ]
        },
        {
          id: 'time_to_hire',
          type: 'select',
          label: 'How did our service impact your time-to-hire?',
          options: [
            { value: 'much_faster', label: 'Much faster than doing it ourselves' },
            { value: 'faster', label: 'Somewhat faster than internal recruitment' },
            { value: 'same', label: 'About the same timeframe' },
            { value: 'slower', label: 'Took longer than expected' }
          ]
        },
        {
          id: 'business_impact',
          type: 'textarea',
          label: 'How has the new hire(s) impacted your business?',
          placeholder: 'Share specific improvements in productivity, revenue, or operations...'
        }
      ]
    }
  },

  private_office: {
    icon: Briefcase,
    color: 'orange',
    questions: {
      post_service: [
        {
          id: 'client_meetings',
          type: 'slider',
          label: 'How effective is the space for client meetings?',
          description: 'Rate the professional impression and meeting quality',
          min: 1, max: 10
        },
        {
          id: 'team_productivity',
          type: 'slider',
          label: 'Rate your team\'s productivity in this office',
          description: 'Consider collaboration, focus, and work environment',
          min: 1, max: 10
        },
        {
          id: 'business_growth',
          type: 'radio',
          label: 'How has having a private office impacted your business growth?',
          options: [
            { value: 'accelerated', label: 'Significantly accelerated our growth' },
            { value: 'enabled', label: 'Enabled new business opportunities' },
            { value: 'improved', label: 'Improved our professional operations' },
            { value: 'neutral', label: 'Neutral impact on growth' }
          ]
        },
        {
          id: 'client_feedback',
          type: 'textarea',
          label: 'What feedback have you received from clients about your office?',
          placeholder: 'Share client reactions and how it has affected your business relationships...'
        }
      ]
    }
  },

  business_formation: {
    icon: Scale,
    color: 'indigo',
    questions: {
      post_inquiry: [
        {
          id: 'complexity_understanding',
          type: 'slider',
          label: 'How well do you understand the business formation process now?',
          description: 'Rate your confidence in the legal requirements',
          min: 1, max: 10
        },
        {
          id: 'timeline_clarity',
          type: 'radio',
          label: 'How clear are you on the formation timeline?',
          options: [
            { value: 'very_clear', label: 'Very clear - know exactly what to expect' },
            { value: 'mostly_clear', label: 'Mostly clear with some minor questions' },
            { value: 'somewhat_clear', label: 'Somewhat clear but have concerns' },
            { value: 'unclear', label: 'Still unclear about the process' }
          ]
        }
      ],
      post_service: [
        {
          id: 'legal_compliance',
          type: 'slider',
          label: 'How confident are you in your business\'s legal compliance?',
          description: 'Rate your confidence in meeting all legal requirements',
          min: 1, max: 10
        },
        {
          id: 'time_saved',
          type: 'select',
          label: 'How much time did our service save you?',
          options: [
            { value: 'weeks', label: 'Saved weeks of research and paperwork' },
            { value: 'months', label: 'Saved months of legal complexity' },
            { value: 'minimal', label: 'Saved minimal time but reduced stress' },
            { value: 'none', label: 'Didn\'t save significant time' }
          ]
        },
        {
          id: 'business_launch',
          type: 'radio',
          label: 'How has proper business formation helped your launch?',
          options: [
            { value: 'accelerated', label: 'Accelerated our market entry significantly' },
            { value: 'enabled', label: 'Enabled us to pursue new opportunities' },
            { value: 'protected', label: 'Protected us from potential legal issues' },
            { value: 'basic', label: 'Provided basic legal foundation' }
          ]
        },
        {
          id: 'investor_readiness',
          type: 'textarea',
          label: 'How has proper formation helped with investors or partnerships?',
          placeholder: 'Share how having proper legal structure has helped your business relationships...'
        }
      ]
    }
  }
};

export const ServiceSpecificQuestions: React.FC<ServiceSpecificQuestionsProps> = ({
  serviceType,
  feedbackStage,
  feedbackData,
  locationId,
  onDataChange,
  onSpecificDataChange,
  onNext,
  onPrevious
}) => {
  const config = serviceQuestionConfigs[serviceType];
  if (!config) return null;

  const questions = config.questions[feedbackStage] || [];
  const IconComponent = config.icon;

  // Show resource breadcrumb if resource is selected
  const resourceBreadcrumb = feedbackData.resource_name ? (
    <div className="mb-6 p-4 bg-primary/5 border border-primary/20 rounded-xl">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
        <MapPin className="w-4 h-4" />
        <span>Your feedback is for:</span>
      </div>
      <div className="flex items-center gap-2 text-base font-semibold text-foreground">
        <Building2 className="w-5 h-5 text-primary" />
        <span>{feedbackData.resource_name}</span>
      </div>
    </div>
  ) : null;

  const renderQuestion = (question: any, index: number) => {
    const questionId = `${serviceType}_${feedbackStage}_${question.id}`;
    const value = feedbackData.specific_feedback?.[questionId] || '';

    return (
      <motion.div
        key={question.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        className="space-y-4 p-6 bg-gradient-to-r from-muted/30 to-muted/10 rounded-2xl border border-muted/50"
      >
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-primary/10 mt-1">
            <IconComponent className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1 space-y-3">
            <Label className="text-base font-medium leading-relaxed">{question.label}</Label>
            {question.description && (
              <p className="text-sm text-muted-foreground">{question.description}</p>
            )}

            {question.type === 'slider' && (
              <div className="space-y-3">
                <Slider
                  value={[value || question.min]}
                  onValueChange={(values) => onSpecificDataChange(questionId, values[0])}
                  max={question.max}
                  min={question.min}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Poor</span>
                  <span className="font-medium text-primary">
                    Score: {value || question.min}/{question.max}
                  </span>
                  <span>Excellent</span>
                </div>
              </div>
            )}

            {question.type === 'radio' && (
              <RadioGroup 
                value={value}
                onValueChange={(val) => onSpecificDataChange(questionId, val)}
                className="space-y-2"
              >
                {question.options.map((option: any) => (
                  <div key={option.value} className="flex items-start space-x-3 p-3 rounded-lg border border-muted/50 hover:bg-muted/30 transition-colors">
                    <RadioGroupItem value={option.value} id={option.value} className="mt-1" />
                    <Label htmlFor={option.value} className="flex-1 cursor-pointer text-sm leading-relaxed">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )}

            {question.type === 'select' && (
              <Select value={value} onValueChange={(val) => onSpecificDataChange(questionId, val)}>
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Select an option" />
                </SelectTrigger>
                <SelectContent>
                  {question.options.map((option: any) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {question.type === 'textarea' && (
              <Textarea
                value={value}
                onChange={(e) => onSpecificDataChange(questionId, e.target.value)}
                placeholder={question.placeholder}
                rows={3}
                className="premium-input"
              />
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  const getStageTitle = () => {
    const stageTitles = {
      post_inquiry: 'Initial Inquiry Experience',
      post_booking: 'Booking Experience',
      post_service: 'Service Experience',
      follow_up: 'Long-term Impact'
    };
    return stageTitles[feedbackStage] || 'Service Feedback';
  };

  const getServiceTitle = () => {
    const serviceTitles = {
      workspace_booking: 'Workspace Booking',
      training_services: 'Training Services',
      recruitment_services: 'Recruitment Services',
      private_office: 'Private Office',
      shared_spaces: 'Shared Spaces',
      virtual_office: 'Virtual Office',
      meeting_rooms: 'Meeting Rooms',
      business_formation: 'Business Formation',
      digital_tools: 'Digital Tools'
    };
    return serviceTitles[serviceType] || serviceType;
  };

  if (questions.length === 0) {
    return (
      <div className="text-center py-8 space-y-4">
        <IconComponent className="w-12 h-12 text-muted-foreground mx-auto" />
        <h3 className="heading-4 text-foreground">No specific questions for this stage</h3>
        <p className="text-muted-foreground">
          Continue to the next section to complete your feedback.
        </p>
        <Button onClick={onNext} className="premium-button">
          Continue
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    );
  }

  const hasAnsweredQuestions = questions.some(q => {
    const questionId = `${serviceType}_${feedbackStage}_${q.id}`;
    return feedbackData.specific_feedback?.[questionId];
  });

  return (
    <div className="space-y-8">
      {/* Resource Breadcrumb */}
      {resourceBreadcrumb}
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-3"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full">
          <IconComponent className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-primary">
            {getServiceTitle()} - {getStageTitle()}
          </span>
        </div>
        <h2 className="heading-3 text-foreground">
          Service-Specific Feedback
        </h2>
        <p className="body-base max-w-2xl mx-auto">
          Help us understand your specific experience with our {getServiceTitle().toLowerCase()} service.
        </p>
      </motion.div>

      <div className="space-y-6">
        {questions.map((question, index) => renderQuestion(question, index))}
      </div>

      <div className="flex justify-between pt-6 border-t border-muted/30">
        <Button 
          variant="outline" 
          onClick={onPrevious}
          className="px-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Previous
        </Button>
        
        <Button 
          onClick={onNext}
          className="premium-button px-6"
        >
          Continue
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};