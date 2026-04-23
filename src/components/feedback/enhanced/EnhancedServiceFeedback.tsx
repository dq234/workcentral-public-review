import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Star, 
  TrendingUp, 
  Users, 
  Target, 
  Lightbulb,
  Rocket,
  Building2,
  Heart,
  CheckCircle,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { trackEvent } from '@/lib/analytics';
import { BusinessImpactQuestions } from './BusinessImpactQuestions';
import { CommunityValueQuestions } from './CommunityValueQuestions';
import { PersonalizedRecommendations } from './PersonalizedRecommendations';
import { SuccessStoryCapture } from './SuccessStoryCapture';
import { ServiceSpecificQuestions } from './ServiceSpecificQuestions';
import { PersonaDetectionStep } from './PersonaDetectionStep';
import { LocationSelectorStep } from './LocationSelectorStep';
import { ServiceTypeSelectorStep } from './ServiceTypeSelectorStep';
import { ResourceSelectorStep } from './ResourceSelectorStep';
import { useFeedbackFlowEngine } from './FeedbackFlowEngine';
import { useVisitorTracking } from '@/hooks/useVisitorTracking';
import { useConversionTracking } from '@/hooks/useConversionTracking';
import { useOptimizedAuth } from '@/hooks/useOptimizedAuth';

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

interface EnhancedServiceFeedbackProps {
  serviceType?: ServiceType;
  serviceId?: string;
  locationId?: string;
  feedbackStage?: FeedbackStage;
  onSubmissionComplete?: () => void;
  onComplete?: () => void;
  embedded?: boolean;
  prefilledData?: {
    locationId?: string;
    serviceType?: string;
    feedbackStage?: string;
    personType?: string;
    contactEmail?: string;
    contactName?: string;
  };
}

interface FeedbackData {
  business_impact_score: number;
  community_value_score: number;
  growth_enablement_score: number;
  time_saved_hours: number;
  roi_expectation: string;
  success_story: string;
  networking_value: number;
  recommendation_nps: number;
  business_advancement: string;
  overall_experience: number;
  improvement_suggestions: string;
  specific_feedback: Record<string, any>;
  // Phase 1 & 2: Anonymous User Attribution
  person_type?: 'prospect' | 'client' | 'member' | 'visitor' | 'unknown';
  contact_email?: string;
  contact_phone?: string;
  visitor_session_id?: string;
  // Resource-specific fields
  resource_id?: string;
  resource_name?: string;
  resource_type?: string;
  resource_metadata?: Record<string, any>;
}

const initialFeedbackData: FeedbackData = {
  business_impact_score: 0,
  community_value_score: 0,
  growth_enablement_score: 0,
  time_saved_hours: 0,
  roi_expectation: '',
  success_story: '',
  networking_value: 0,
  recommendation_nps: 0,
  business_advancement: '',
  overall_experience: 0,
  improvement_suggestions: '',
  specific_feedback: {}
};

const serviceContexts = {
  workspace_booking: {
    title: 'Your Business Growth Journey',
    subtitle: 'Help us understand how WorkCentral accelerated your business success',
    icon: Building2,
    color: 'from-blue-500 to-purple-600',
    welcomeMessage: "We're excited to hear how your workspace experience contributed to your business growth!"
  },
  training_services: {
    title: 'Your Skill Development Impact',
    subtitle: 'Share how our training transformed your business capabilities',
    icon: Rocket,
    color: 'from-green-500 to-blue-600',
    welcomeMessage: "Tell us how our training program accelerated your business success!"
  },
  recruitment_services: {
    title: 'Your Team Building Success',
    subtitle: 'Help us understand the impact on your business growth',
    icon: Users,
    color: 'from-purple-500 to-pink-600',
    welcomeMessage: "Share how our recruitment services contributed to your business expansion!"
  },
  private_office: {
    title: 'Your Private Office Impact',
    subtitle: 'How has your dedicated space enabled business growth?',
    icon: Building2,
    color: 'from-yellow-500 to-orange-600',
    welcomeMessage: "We'd love to hear how your private office accelerated your business success!"
  }
};

const EnhancedServiceFeedback: React.FC<EnhancedServiceFeedbackProps> = ({
  serviceType: propsServiceType,
  serviceId,
  locationId: initialLocationId,
  feedbackStage: propsFeedbackStage = 'post_service',
  onSubmissionComplete,
  onComplete,
  embedded = false,
  prefilledData
}) => {
  // Handle prefilled data
  const initialServiceType = (prefilledData?.serviceType as ServiceType) || propsServiceType;
  const feedbackStage = (prefilledData?.feedbackStage as FeedbackStage) || propsFeedbackStage;
  const initialLocation = prefilledData?.locationId || initialLocationId;
  
  const [currentStep, setCurrentStep] = useState(0);
  const [serviceType, setServiceType] = useState<ServiceType>(initialServiceType || 'workspace_booking');
  const [feedbackData, setFeedbackData] = useState<FeedbackData>({
    ...initialFeedbackData,
    person_type: (prefilledData?.personType as any) || undefined,
    contact_email: prefilledData?.contactEmail || undefined
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [selectedLocationId, setSelectedLocationId] = useState<string | undefined>(initialLocation);
  const [sessionId] = useState(() => crypto.randomUUID());
  
  // Initialize visitor tracking for anonymous users
  const visitorTracking = useVisitorTracking();
  const { user } = useOptimizedAuth();
  
  // Conversion tracking with UTM parameters
  const conversionTracking = useConversionTracking({
    surveyId: serviceId,
    sessionId,
    utmData: {
      utm_source: new URLSearchParams(window.location.search).get('utm_source') || undefined,
      utm_medium: new URLSearchParams(window.location.search).get('utm_medium') || undefined,
      utm_campaign: new URLSearchParams(window.location.search).get('utm_campaign') || undefined,
    }
  });

  const serviceContext = serviceContexts[serviceType] || serviceContexts.workspace_booking;
  const IconComponent = serviceContext.icon;

  // Use the feedback flow engine to determine optimal question flow
  const flowEngine = useFeedbackFlowEngine({
    serviceType,
    feedbackStage,
    feedbackData,
    userProfile
  });

  const optimalFlow = flowEngine.getOptimalQuestionFlow();
  
  const allStepComponents = {
    service_type_selector: ServiceTypeSelectorStep,
    location_selector: LocationSelectorStep,
    resource_selector: ResourceSelectorStep,
    welcome: WelcomeStep,
    persona_detection: PersonaDetectionStep,
    service_specific: ServiceSpecificQuestions,
    business_impact: BusinessImpactQuestions,
    community_value: CommunityValueQuestions,
    success_story: SuccessStoryCapture,
    recommendations: PersonalizedRecommendations
  };

  // Determine which selection steps to show
  const shouldShowServiceSelector = !initialServiceType;
  const shouldShowLocationSelector = !selectedLocationId;
  const shouldShowResourceSelector = selectedLocationId && serviceType && !feedbackData.resource_id;
  const shouldShowPersonaDetection = !userProfile?.id;
  
  // Build flow with conditional steps
  let baseFlow = optimalFlow;
  
  // Add persona detection if user is not authenticated
  if (shouldShowPersonaDetection) {
    baseFlow = ['persona_detection', ...baseFlow];
  }
  
  // Add resource selector after location (if both service and location are selected)
  if (shouldShowResourceSelector) {
    baseFlow = ['resource_selector', ...baseFlow];
  }
  
  // Add location selector if location not provided
  if (shouldShowLocationSelector) {
    baseFlow = ['location_selector', ...baseFlow];
  }
  
  // Add service selector if service type not provided (must be first)
  if (shouldShowServiceSelector) {
    baseFlow = ['service_type_selector', ...baseFlow];
  }

  const steps = baseFlow.map(stepId => ({
    id: stepId,
    title: getStepTitle(stepId),
    component: allStepComponents[stepId] || WelcomeStep
  }));

  function getStepTitle(stepId: string) {
    const titles = {
      service_type_selector: 'Service Type',
      location_selector: 'Location',
      resource_selector: 'Resource',
      welcome: 'Welcome',
      persona_detection: 'About You',
      service_specific: 'Service Experience',
      business_impact: 'Business Impact',
      community_value: 'Community Value',
      success_story: 'Success Story',
      recommendations: 'Recommendations'
    };
    return titles[stepId] || stepId;
  }

  const handleServiceSelect = (selectedServiceType: string) => {
    setServiceType(selectedServiceType as ServiceType);
    
    // Track step completion and move to next
    conversionTracking.trackStepComplete(currentStep, 'service_type_selector');
    setCurrentStep(prev => prev + 1);
    
    // Track next step start
    if (currentStep + 1 < steps.length) {
      conversionTracking.trackStepStart(currentStep + 1, steps[currentStep + 1].id);
    }
  };

  const handleLocationSelect = (locationId: string) => {
    setSelectedLocationId(locationId);
    
    // Track step completion and move to next
    conversionTracking.trackStepComplete(currentStep, 'location_selector');
    setCurrentStep(prev => prev + 1);
    
    // Track next step start
    if (currentStep + 1 < steps.length) {
      conversionTracking.trackStepStart(currentStep + 1, steps[currentStep + 1].id);
    }
  };

  const handleResourceSelect = (resourceId: string, resourceName: string, resourceMetadata: any) => {
    setFeedbackData(prev => ({
      ...prev,
      resource_id: resourceId,
      resource_name: resourceName,
      resource_metadata: resourceMetadata
    }));
    
    // Track step completion and move to next
    conversionTracking.trackStepComplete(currentStep, 'resource_selector');
    setCurrentStep(prev => prev + 1);
    
    // Track next step start
    if (currentStep + 1 < steps.length) {
      conversionTracking.trackStepStart(currentStep + 1, steps[currentStep + 1].id);
    }
  };
  
  const handleNextStep = () => {
    // Track current step completion
    conversionTracking.trackStepComplete(currentStep, steps[currentStep].id);
    
    const nextStep = Math.min(steps.length - 1, currentStep + 1);
    setCurrentStep(nextStep);
    
    // Track next step start
    if (nextStep < steps.length) {
      conversionTracking.trackStepStart(nextStep, steps[nextStep].id);
    }
  };
  
  const handlePreviousStep = () => {
    const prevStep = Math.max(0, currentStep - 1);
    setCurrentStep(prevStep);
    
    // Track going back
    conversionTracking.trackStepStart(prevStep, steps[prevStep].id);
  };

  useEffect(() => {
    fetchUserProfile();
    initializeVisitorTracking();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        setUserProfile(profile);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const initializeVisitorTracking = async () => {
    try {
      await visitorTracking.initializeVisitorTracking();
    } catch (error) {
      console.error('Error initializing visitor tracking:', error);
    }
  };

  const handleDataChange = (field: keyof FeedbackData, value: any) => {
    setFeedbackData(prev => ({ ...prev, [field]: value }));
  };

  const handleSpecificDataChange = (key: string, value: any) => {
    setFeedbackData(prev => ({
      ...prev,
      specific_feedback: { ...prev.specific_feedback, [key]: value }
    }));
  };

  const submitFeedback = async () => {
    setIsSubmitting(true);
    try {
      // Get current visitor session if not authenticated
      const visitorSessionId = !userProfile?.id && visitorTracking.visitor 
        ? visitorTracking.visitor.id
        : null;

      // Map our enhanced feedback data to the service_feedback table schema
      const { data: insertedFeedback, error } = await supabase
        .from('service_feedback')
        .insert({
          service_type: serviceType,
          service_id: serviceId,
          location_id: selectedLocationId,
          feedback_stage: feedbackStage,
          user_id: userProfile?.id,
          overall_rating: feedbackData.overall_experience,
          likelihood_recommend: feedbackData.recommendation_nps,
          positive_feedback: feedbackData.success_story,
          improvement_suggestions: feedbackData.improvement_suggestions,
          submission_method: 'form',
          // Phase 1 & 2: Anonymous User Attribution
          visitor_session_id: visitorSessionId,
          contact_email: feedbackData.contact_email || userProfile?.email,
          contact_phone: feedbackData.contact_phone,
          person_type: feedbackData.person_type || 'unknown',
          // Resource information
          resource_id: feedbackData.resource_id,
          resource_name: feedbackData.resource_name,
          feedback_data: {
            business_impact_score: feedbackData.business_impact_score,
            community_value_score: feedbackData.community_value_score,
            growth_enablement_score: feedbackData.growth_enablement_score,
            time_saved_hours: feedbackData.time_saved_hours,
            roi_expectation: feedbackData.roi_expectation,
            networking_value: feedbackData.networking_value,
            business_advancement: feedbackData.business_advancement,
            specific_feedback: feedbackData.specific_feedback,
            enhanced_feedback: true,
            resource_type: feedbackData.resource_type,
            resource_metadata: feedbackData.resource_metadata
          } as any
        })
        .select()
        .single();

      if (error) {
        console.error('Failed to save feedback to database:', error);
        throw new Error(error.message || 'Failed to save feedback');
      }

      // SUCCESS - Show immediately to user
      toast.success('Thank you for sharing your success story!');
      setSubmitted(true);
      onSubmissionComplete?.();
      onComplete?.();

      // Track analytics (non-blocking, uses trackEvent which handles errors gracefully)
      trackEvent('feedback_submitted', {
        service_type: serviceType,
        feedback_stage: feedbackStage,
        person_type: feedbackData.person_type,
        business_impact_score: feedbackData.business_impact_score,
        nps_score: feedbackData.recommendation_nps,
        has_contact_info: !!(feedbackData.contact_email || feedbackData.contact_phone),
        method: 'form'
      }).catch(err => console.warn('Analytics tracking failed (non-critical):', err));

      // Track conversion funnel completion (non-blocking)
      conversionTracking.trackFormSubmission({
        companyName: feedbackData.contact_email,
        industry: serviceType,
        positionTitle: feedbackData.person_type,
        urgency: feedbackData.overall_experience >= 4 ? 'high' : 'medium',
        companySize: 'feedback'
      }).catch(err => console.warn('Conversion tracking failed (non-critical):', err));

      // Trigger automated follow-up based on rating (non-blocking)
      if (insertedFeedback?.id) {
        supabase.functions.invoke('feedback-automation', {
          body: {
            feedbackId: insertedFeedback.id,
            action: 'auto_process'
          }
        }).then(() => {
          console.log('Feedback automation triggered successfully');
        }).catch(automationError => {
          console.warn('Automation trigger failed (non-critical):', automationError);
        });
      }

    } catch (error) {
      console.error('Error submitting feedback:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error('Failed to submit feedback. Please try again.', {
        description: errorMessage
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCurrentVisitorSessionId = async (): Promise<string | null> => {
    try {
      if (!visitorTracking.visitor?.id) return null;
      
      const { data: sessions } = await supabase
        .from('visitor_sessions')
        .select('id')
        .eq('visitor_id', visitorTracking.visitor.id)
        .eq('is_active', true)
        .order('session_start', { ascending: false })
        .limit(1);
      
      return sessions?.[0]?.id || null;
    } catch (error) {
      console.error('Error getting visitor session:', error);
      return null;
    }
  };

  if (submitted) {
    return <ThankYouStep serviceContext={serviceContext} feedbackData={feedbackData} />;
  }

  const CurrentStepComponent = steps[currentStep].component;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-secondary/10">
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-r ${serviceContext.color} mb-6`}
            >
              <IconComponent className="w-8 h-8 text-white" />
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="heading-2 text-foreground mb-2"
            >
              {serviceContext.title}
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="body-large max-w-2xl mx-auto"
            >
              {serviceContext.subtitle}
            </motion.p>
          </div>

          {/* Progress Bar */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ delay: 0.5 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-muted-foreground">
                Step {currentStep + 1} of {steps.length}
              </span>
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                {steps[currentStep].title}
              </Badge>
            </div>
            <Progress 
              value={(currentStep / (steps.length - 1)) * 100} 
              className="h-2 bg-muted"
            />
          </motion.div>

          {/* Main Content */}
          <Card className="premium-card border-0 shadow-2xl">
            <CardContent className="p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <CurrentStepComponent
                    serviceType={serviceType}
                    feedbackStage={feedbackStage}
                    serviceContext={serviceContext}
                    feedbackData={feedbackData}
                    userProfile={userProfile}
                    locationId={selectedLocationId}
                    onDataChange={handleDataChange}
                    onSpecificDataChange={handleSpecificDataChange}
                    onServiceSelect={handleServiceSelect}
                    onLocationSelect={handleLocationSelect}
                    onResourceSelect={handleResourceSelect}
                    onNext={handleNextStep}
                    onPrevious={handlePreviousStep}
                    onSubmit={submitFeedback}
                    isSubmitting={isSubmitting}
                    isFirstStep={currentStep === 0}
                    isLastStep={currentStep === steps.length - 1}
                    flowEngine={flowEngine}
                  />
                </motion.div>
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

// Welcome Step Component
const WelcomeStep: React.FC<any> = ({ serviceContext, userProfile, onNext }) => {
  return (
    <div className="text-center space-y-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full">
          <Heart className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-primary">WorkCentral Community</span>
        </div>
        
        <h2 className="heading-3 text-foreground">
          Hello {userProfile?.first_name || 'there'}! 
        </h2>
        
        <p className="body-large max-w-lg mx-auto">
          {serviceContext.welcomeMessage}
        </p>
        
        <div className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-2xl p-6 max-w-md mx-auto">
          <div className="flex items-center gap-3 mb-3">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="font-medium text-foreground">Why your feedback matters</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Your insights help us create better experiences for our entire business community and enable more success stories like yours.
          </p>
        </div>
      </motion.div>

      <Button 
        onClick={onNext}
        size="lg"
        className="premium-button px-8 py-3 rounded-xl"
      >
        Share My Success Story
        <ArrowRight className="w-4 h-4 ml-2" />
      </Button>
    </div>
  );
};

// Thank You Step Component
const ThankYouStep: React.FC<any> = ({ serviceContext, feedbackData }) => {
  return (
    <Card className="max-w-2xl mx-auto premium-card">
      <CardContent className="p-8 text-center space-y-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", duration: 0.5 }}
        >
          <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-6" />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <h2 className="heading-2 text-foreground">Thank You for Being Part of Our Community!</h2>
          <p className="body-large">
            Your success story will inspire other entrepreneurs and help us continue enabling business growth across our community.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-2xl p-6"
        >
          <h3 className="font-semibold text-foreground mb-3">What happens next?</h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Our team will review your feedback within 24 hours</p>
            <p>• You'll receive personalized recommendations to accelerate your growth</p>
            <p>• Your success story might be featured in our community spotlight</p>
            <p>• You'll get priority access to new services that match your business needs</p>
          </div>
        </motion.div>

        <div className="flex gap-4 justify-center">
          <Button variant="outline" size="sm">
            Explore More Services
          </Button>
          <Button size="sm" className="premium-button">
            Join Our Success Community
          </Button>
        </div>

        <Badge variant="secondary" className="bg-primary/10 text-primary">
          Feedback ID: WC-{Date.now()}
        </Badge>
      </CardContent>
    </Card>
  );
};

export default EnhancedServiceFeedback;