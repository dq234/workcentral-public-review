import React, { useState, useCallback, Suspense } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ChevronLeft, ChevronRight, Save, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useFormProgress } from '@/hooks/useFormProgress';
import FormProgressIndicator from './FormProgressIndicator';
import { useConversionTracking } from '@/hooks/useConversionTracking';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import CalendarIntegration from './CalendarIntegration';

// Import centralized types
import type { RecruitmentSurveyData, RecruitmentSurveyProps } from '@/types/recruitment';

// Import constants for step components
import { EXPANDED_INDUSTRIES, searchIndustries } from '@/constants/recruitment/industries';
import { getRelevantSkills, searchSkills } from '@/constants/recruitment/skills';
import { CURRENCIES, getSalaryRangesForCurrency } from '@/constants/recruitment/currencies';

// Lazy load step components for optimal performance
const CompanyInfoStep = React.lazy(() => import('./steps/CompanyInfoStep'));
const ContactInfoStep = React.lazy(() => import('./steps/ContactInfoStep'));
const PositionDetailsStep = React.lazy(() => import('./steps/PositionDetailsStep'));
const CompensationStep = React.lazy(() => import('./steps/CompensationStep'));
const RequirementsStep = React.lazy(() => import('./steps/RequirementsStep'));
const HiringProcessStep = React.lazy(() => import('./steps/HiringProcessStep'));
const CompanyCultureStep = React.lazy(() => import('./steps/CompanyCultureStep'));
const ChallengesStep = React.lazy(() => import('./steps/ChallengesStep'));

const initialFormData: RecruitmentSurveyData = {
  companyName: '',
  industry: '',
  companySize: '',
  companyStage: '',
  website: '',
  contactName: '',
  email: '',
  phone: '',
  jobTitle: '',
  positionTitle: '',
  department: '',
  seniority: '',
  employmentType: '',
  location: '',
  remotePolicy: '',
  requiredSkills: [],
  experienceYears: '',
  education: '',
  certifications: '',
  salaryRange: '',
  currency: 'USD',
  benefitsOffered: [],
  equityOffered: '',
  benefits: '',
  equity: '',
  urgency: '',
  startDate: '',
  hiringProcess: [],
  interviewStages: '',
  workEnvironment: '',
  companyValues: [],
  teamSize: '',
  reportingStructure: '',
  hiringChallenges: [],
  candidatePreferences: [],
  successMetrics: [],
  additionalRequirements: '',
  specialConsiderations: ''
};

const TOTAL_STEPS = 8;

const UnifiedRecruitmentSurvey: React.FC<RecruitmentSurveyProps> = ({ onComplete }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCalendarIntegration, setShowCalendarIntegration] = useState(false);
  const [submittedData, setSubmittedData] = useState<RecruitmentSurveyData | null>(null);
  const [sessionId] = useState(() => crypto.randomUUID());
  const [errors, setErrors] = useState<Record<string, string>>({});

  const stepTitles = [
    'Company Info', 'Contact Info', 'Position Details', 'Compensation',
    'Requirements', 'Hiring Process', 'Company Culture', 'Challenges & Goals'
  ];

  const { 
    currentStep, 
    formData, 
    updateFormData, 
    nextStep,
    previousStep, 
    saveProgress,
    getCompletionPercentage,
    getEstimatedTimeRemaining,
    lastSaved
  } = useFormProgress('recruitment-survey', initialFormData, TOTAL_STEPS);

  const { trackFormSubmission } = useConversionTracking({
    sessionId,
    currentStep,
    stepName: stepTitles[currentStep]
  });

  const validateStep = useCallback((step: number, data: RecruitmentSurveyData) => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 0: // Company Info
        if (!data.companyName) newErrors.companyName = 'Company name is required';
        if (!data.industry) newErrors.industry = 'Industry is required';
        if (!data.companySize) newErrors.companySize = 'Company size is required';
        break;
      case 1: // Contact Info
        if (!data.contactName) newErrors.contactName = 'Contact name is required';
        if (!data.email) newErrors.email = 'Email is required';
        if (data.email && !/\S+@\S+\.\S+/.test(data.email)) {
          newErrors.email = 'Valid email is required';
        }
        break;
      case 2: // Position Details
        if (!data.positionTitle) newErrors.positionTitle = 'Position title is required';
        if (!data.department) newErrors.department = 'Department is required';
        if (!data.seniority) newErrors.seniority = 'Seniority level is required';
        break;
      case 3: // Compensation
        if (!data.currency) newErrors.currency = 'Currency is required';
        if (!data.salaryRange) newErrors.salaryRange = 'Salary range is required';
        break;
      case 4: // Requirements
        if (!data.requiredSkills.length) newErrors.requiredSkills = 'At least one skill is required';
        if (!data.experienceYears) newErrors.experienceYears = 'Experience requirement is required';
        break;
      case 5: // Hiring Process
        if (!data.urgency) newErrors.urgency = 'Urgency level is required';
        break;
      case 6: // Company Culture
        if (!data.workEnvironment) newErrors.workEnvironment = 'Work environment is required';
        break;
      case 7: // Challenges
        // Optional validations - this step is more informational
        break;
    }

    return newErrors;
  }, []);

  const handleNext = useCallback(() => {
    const stepErrors = validateStep(currentStep, formData);
    
    if (Object.keys(stepErrors).length === 0) {
      setErrors({});
      nextStep();
      saveProgress();
    } else {
      setErrors(stepErrors);
    }
  }, [currentStep, formData, validateStep, nextStep, saveProgress]);

  const handlePrev = useCallback(() => {
    if (currentStep > 0) {
      previousStep();
    }
  }, [currentStep, previousStep]);

  const handleSubmit = useCallback(async () => {
    const finalErrors = validateStep(currentStep, formData);
    
    if (Object.keys(finalErrors).length > 0) {
      setErrors(finalErrors);
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Step 1: Generate AI recommendations
      let aiRecommendations = null;
      try {
        console.log('Generating AI recommendations...');
        const { data: aiData, error: aiError } = await supabase.functions.invoke('generate-recruitment-recommendations', {
          body: { surveyData: formData }
        });
        
        if (aiError) {
          console.warn('AI recommendations failed:', aiError);
        } else {
          aiRecommendations = aiData;
          console.log('AI recommendations generated successfully');
        }
      } catch (aiError) {
        console.warn('AI recommendations error:', aiError);
        // Continue without AI recommendations
      }

      // Step 2: Insert survey data
      const { data, error } = await supabase
        .from('recruitment_surveys')
        .insert({
          email: formData.email,
          survey_data: formData as any,
          ai_recommendations: aiRecommendations
        })
        .select()
        .single();

      if (error) {
        console.error('Error submitting survey:', error);
        toast.error('Failed to submit survey. Please try again.');
        return;
      }

      console.log('Survey submitted successfully:', data);

      // Step 3: Send confirmation email to customer
      try {
        console.log('Sending confirmation email...');
        const { error: confirmationError } = await supabase.functions.invoke('send-recruitment-confirmation', {
          body: { 
            email: formData.email,
            surveyData: formData,
            aiRecommendations: aiRecommendations 
          }
        });
        
        if (confirmationError) {
          console.error('Failed to send confirmation email:', confirmationError);
          // Don't block flow for email failure
        } else {
          console.log('Confirmation email sent successfully');
        }
      } catch (emailError) {
        console.error('Confirmation email error:', emailError);
        // Don't block flow for email failure
      }

      // Step 4: Send team notification
      try {
        console.log('Sending team notification...');
        const { error: teamNotificationError } = await supabase.functions.invoke('send-recruitment-team-notification', {
          body: { 
            surveyData: formData,
            aiRecommendations: aiRecommendations,
            surveyId: data.id
          }
        });
        
        if (teamNotificationError) {
          console.error('Failed to send team notification:', teamNotificationError);
          // Don't block flow for email failure
        } else {
          console.log('Team notification sent successfully');
        }
      } catch (teamEmailError) {
        console.error('Team notification error:', teamEmailError);
        // Don't block flow for email failure
      }

      toast.success('Survey submitted successfully! You will receive a confirmation email shortly.');
      trackFormSubmission(formData);

      setSubmittedData(formData);
      setShowCalendarIntegration(true);
      onComplete?.(formData);
      
    } catch (error) {
      console.error('Error submitting survey:', error);
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [currentStep, formData, validateStep, trackFormSubmission, onComplete]);

  const renderStepContent = () => {
    const stepProps = {
      formData,
      updateFormData,
      errors,
    };

    switch (currentStep) {
      case 0:
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <CompanyInfoStep 
              {...stepProps} 
              industries={EXPANDED_INDUSTRIES} 
              searchIndustries={searchIndustries} 
            />
          </Suspense>
        );
      case 1:
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <ContactInfoStep {...stepProps} />
          </Suspense>
        );
      case 2:
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <PositionDetailsStep 
              {...stepProps} 
              skills={getRelevantSkills('', '').map(s => ({ value: s, label: s, category: 'General' }))} 
              searchSkills={(query: string) => searchSkills(getRelevantSkills('', ''), query).map(s => ({ value: s, label: s, category: 'General' }))} 
            />
          </Suspense>
        );
      case 3:
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <CompensationStep 
              {...stepProps} 
              currencies={Object.values(CURRENCIES).map(c => ({ code: c.code, symbol: c.symbol, name: c.name }))} 
              salaryRanges={[
                { value: '50-75k', label: '$50,000 - $75,000' },
                { value: '75-100k', label: '$75,000 - $100,000' },
                { value: '100-150k', label: '$100,000 - $150,000' }
              ]} 
            />
          </Suspense>
        );
      case 4:
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <RequirementsStep {...stepProps} />
          </Suspense>
        );
      case 5:
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <HiringProcessStep {...stepProps} />
          </Suspense>
        );
      case 6:
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <CompanyCultureStep {...stepProps} />
          </Suspense>
        );
      case 7:
        return (
          <Suspense fallback={<LoadingSpinner />}>
            <ChallengesStep {...stepProps} />
          </Suspense>
        );
      default:
        return null;
    }
  };

  if (showCalendarIntegration && submittedData) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center mb-6">
              <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-green-700 mb-2">Survey Completed!</h2>
              <p className="text-muted-foreground">
                Thank you for providing detailed information about your hiring needs.
              </p>
            </div>
            
            <CalendarIntegration 
              leadData={{
                name: submittedData.contactName,
                email: submittedData.email,
                company: submittedData.companyName,
                position: submittedData.positionTitle,
                urgency: submittedData.urgency,
                leadGrade: 'A'
              }}
              onBookingComplete={() => {
                toast.success('Consultation scheduled successfully!');
              }}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-6">
      {/* Progress Header */}
      <div className="bg-card rounded-lg p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Recruitment Assessment</h1>
          <span className="text-sm text-muted-foreground">
            Step {currentStep + 1} of {TOTAL_STEPS}
          </span>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>{stepTitles[currentStep]}</span>
            <span>{getCompletionPercentage()}% Complete</span>
          </div>
          <Progress value={getCompletionPercentage()} className="h-2" />
        </div>
      </div>

      {/* Form Progress Indicator */}
      <FormProgressIndicator 
        currentStep={currentStep}
        totalSteps={TOTAL_STEPS}
        stepTitles={stepTitles}
        completionPercentage={getCompletionPercentage()}
        estimatedTimeRemaining={getEstimatedTimeRemaining()}
        lastSaved={lastSaved}
      />

      {/* Step Content */}
      <div className="min-h-[600px]">
        {renderStepContent()}
      </div>

      {/* Navigation Buttons */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrev}
              disabled={currentStep === 0}
              className="flex items-center gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                onClick={saveProgress}
                className="flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                Save Progress
              </Button>

              {currentStep < TOTAL_STEPS - 1 ? (
                <Button
                  onClick={handleNext}
                  className="flex items-center gap-2"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                >
                  {isSubmitting ? (
                    <>
                      <LoadingSpinner />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Complete Survey
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Validation Alert */}
      {Object.keys(errors).length > 0 && (
        <Alert variant="destructive">
          <AlertDescription>
            Please fix the errors above before proceeding.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default UnifiedRecruitmentSurvey;