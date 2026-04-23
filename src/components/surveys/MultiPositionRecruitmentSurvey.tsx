import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// Import step components
import CompanyInfoStep from './multi-position/CompanyInfoStep';
import ContactInfoStep from './multi-position/ContactInfoStep';
import PositionCard from './multi-position/PositionCard';
import CompensationStep from './multi-position/CompensationStep';
import RequirementsStep from './multi-position/RequirementsStep';
import HiringProcessStep from './multi-position/HiringProcessStep';
import CompanyCultureStep from './multi-position/CompanyCultureStep';
import ChallengesStep from './multi-position/ChallengesStep';

// Import types
import { MultiPosition, MultiPositionCompanyInfo, MultiPositionContactInfo, MultiPositionFormData } from './multi-position/types';

const MultiPositionRecruitmentSurvey: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize with complete MultiPosition structure
  const createEmptyPosition = (): MultiPosition => ({
    id: Date.now().toString(),
    title: '',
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
    benefits: [],
    equityOffered: '',
    urgency: '',
    startDate: '',
    hiringProcess: [],
    interviewStages: '',
    teamSize: '',
    reportingStructure: '',
    additionalRequirements: ''
  });

  const [companyInfo, setCompanyInfo] = useState<MultiPositionCompanyInfo>({
    name: '',
    industry: '',
    size: '',
    website: '',
    location: '',
    description: '',
    workEnvironment: '',
    remotePolicy: '',
    companyValues: []
  });

  const [contactInfo, setContactInfo] = useState<MultiPositionContactInfo>({
    name: '',
    email: '',
    phone: '',
    title: ''
  });

  const [positions, setPositions] = useState<MultiPosition[]>([createEmptyPosition()]);
  const [hiringChallenges, setHiringChallenges] = useState<string[]>([]);
  const [candidatePreferences, setCandidatePreferences] = useState<string[]>([]);
  const [successMetrics, setSuccessMetrics] = useState<string[]>([]);
  const [timeline, setTimeline] = useState('');
  const [budget, setBudget] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');

  const updateCompanyInfo = (field: keyof MultiPositionCompanyInfo, value: string | string[]) => {
    setCompanyInfo(prev => ({ ...prev, [field]: value }));
  };

  const addCompanyValue = (value: string) => {
    setCompanyInfo(prev => ({
      ...prev,
      companyValues: [...prev.companyValues, value]
    }));
  };

  const removeCompanyValue = (index: number) => {
    setCompanyInfo(prev => ({
      ...prev,
      companyValues: prev.companyValues.filter((_, i) => i !== index)
    }));
  };

  const updateContactInfo = (field: keyof MultiPositionContactInfo, value: string) => {
    setContactInfo(prev => ({ ...prev, [field]: value }));
  };

  const updatePosition = (index: number, field: keyof MultiPosition, value: string | string[]) => {
    setPositions(prev => prev.map((pos, i) => 
      i === index ? { ...pos, [field]: value } : pos
    ));
  };

  const addPosition = () => {
    if (positions.length < 10) {
      setPositions(prev => [...prev, createEmptyPosition()]);
    }
  };

  const removePosition = (index: number) => {
    setPositions(prev => prev.filter((_, i) => i !== index));
  };

  const updateFormData = (updates: Partial<MultiPositionFormData>) => {
    if (updates.hiringChallenges !== undefined) setHiringChallenges(updates.hiringChallenges);
    if (updates.candidatePreferences !== undefined) setCandidatePreferences(updates.candidatePreferences);
    if (updates.successMetrics !== undefined) setSuccessMetrics(updates.successMetrics);
    if (updates.timeline !== undefined) setTimeline(updates.timeline);
    if (updates.budget !== undefined) setBudget(updates.budget);
    if (updates.specialInstructions !== undefined) setSpecialInstructions(updates.specialInstructions);
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 0: // Company Info
        return !!(companyInfo.name && companyInfo.industry && companyInfo.size && 
                 companyInfo.location && companyInfo.description);
      case 1: // Contact Info
        return !!(contactInfo.name && contactInfo.email && contactInfo.title);
      case 2: // Position Details
        return positions.every(pos => pos.title && pos.department && pos.seniority);
      case 3: // Compensation
        return positions.every(pos => pos.currency && pos.salaryRange);
      case 4: // Requirements
        return positions.every(pos => pos.requiredSkills.length > 0 && pos.experienceYears);
      case 5: // Hiring Process
        return positions.every(pos => pos.urgency);
      case 6: // Company Culture
        return !!(companyInfo.workEnvironment && companyInfo.remotePolicy);
      case 7: // Challenges & Goals
        return true; // Optional step
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 7));
    } else {
      toast.error('Please fill in all required fields before continuing');
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const handleSubmit = async () => {
    if (!validateStep(7)) {
      toast.error('Please complete all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData: MultiPositionFormData = {
        companyInfo,
        contactInfo,
        positions,
        hiringChallenges,
        candidatePreferences,
        successMetrics,
        timeline,
        budget,
        specialInstructions
      };

      const { data, error } = await supabase.functions.invoke('process-multi-position-recruitment', {
        body: {
          submissionId: crypto.randomUUID(),
          companyInfo,
          contactInfo,
          positions,
          hiringChallenges,
          candidatePreferences,
          successMetrics,
          urgencyLevel: 'standard',
          totalPositions: positions.length
        }
      });

      if (error) throw error;

      toast.success('Multi-position recruitment request submitted successfully!', {
        description: 'You will receive confirmation emails and updates shortly.'
      });

      // Reset form
      setCurrentStep(0);
      setCompanyInfo({
        name: '', industry: '', size: '', website: '', location: '',
        description: '', workEnvironment: '', remotePolicy: '', companyValues: []
      });
      setContactInfo({ name: '', email: '', phone: '', title: '' });
      setPositions([createEmptyPosition()]);
      setHiringChallenges([]);
      setCandidatePreferences([]);
      setSuccessMetrics([]);
      setTimeline('');
      setBudget('');
      setSpecialInstructions('');

    } catch (error: any) {
      console.error('Error submitting multi-position recruitment:', error);
      toast.error('Failed to submit request', {
        description: error.message || 'Please try again later'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    'Company Information',
    'Contact Details', 
    'Position Details',
    'Compensation & Benefits',
    'Requirements & Qualifications',
    'Hiring Process',
    'Company Culture',
    'Challenges & Goals'
  ];

  const stepProgress = ((currentStep + 1) / steps.length) * 100;

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <CompanyInfoStep
            companyInfo={companyInfo}
            updateCompanyInfo={updateCompanyInfo}
            addCompanyValue={addCompanyValue}
            removeCompanyValue={removeCompanyValue}
          />
        );
      case 1:
        return (
          <ContactInfoStep
            contactInfo={contactInfo}
            updateContactInfo={updateContactInfo}
          />
        );
      case 2:
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Position Details
                  <Button
                    onClick={addPosition}
                    disabled={positions.length >= 10}
                    size="sm"
                  >
                    Add Position
                  </Button>
                </CardTitle>
              </CardHeader>
            </Card>

            {positions.map((position, index) => (
              <PositionCard
                key={position.id}
                position={position}
                index={index}
                updatePosition={updatePosition}
                removePosition={removePosition}
                canRemove={positions.length > 1}
              />
            ))}

            {positions.length >= 10 && (
              <Alert>
                <AlertDescription>
                  Maximum of 10 positions allowed. For larger requirements, please contact us directly.
                </AlertDescription>
              </Alert>
            )}
          </div>
        );
      case 3:
        return (
          <CompensationStep
            positions={positions}
            updatePosition={updatePosition}
          />
        );
      case 4:
        return (
          <RequirementsStep
            positions={positions}
            updatePosition={updatePosition}
          />
        );
      case 5:
        return (
          <HiringProcessStep
            positions={positions}
            updatePosition={updatePosition}
          />
        );
      case 6:
        return (
          <CompanyCultureStep
            companyInfo={companyInfo}
            updateCompanyInfo={updateCompanyInfo}
          />
        );
      case 7:
        return (
          <ChallengesStep
            formData={{
              companyInfo,
              contactInfo,
              positions,
              hiringChallenges,
              candidatePreferences,
              successMetrics,
              timeline,
              budget,
              specialInstructions
            }}
            updateFormData={updateFormData}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Progress Header */}
      <Card>
        <CardHeader>
          <CardTitle className="text-center">Multi-Position Recruitment Assessment</CardTitle>
          <div className="space-y-2">
            <Progress value={stepProgress} className="w-full" />
            <p className="text-center text-sm text-muted-foreground">
              Step {currentStep + 1} of {steps.length}: {steps[currentStep]}
            </p>
          </div>
        </CardHeader>
      </Card>

      {/* Step Content */}
      <div className="space-y-6">
        {renderStepContent()}
      </div>

      {/* Navigation */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>

            {currentStep < 7 ? (
              <Button onClick={nextStep}>
                Next
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button 
                onClick={handleSubmit} 
                disabled={isSubmitting}
                className="min-w-[200px]"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Submit All Positions
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MultiPositionRecruitmentSurvey;