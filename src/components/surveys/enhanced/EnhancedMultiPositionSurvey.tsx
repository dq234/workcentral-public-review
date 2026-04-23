import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ChevronLeft, ChevronRight, CheckCircle2, Sparkles } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// Enhanced components
import { EnhancedProgress } from '@/components/ui/enhanced-progress';
import { BulkOperations } from '@/components/ui/bulk-operations';
import { useEnhancedFormProgress } from '@/hooks/useEnhancedFormProgress';

// Import step components
import CompanyInfoStep from '../multi-position/CompanyInfoStep';
import ContactInfoStep from '../multi-position/ContactInfoStep';
import PositionCard from '../multi-position/PositionCard';
import CompensationStep from '../multi-position/CompensationStep';
import RequirementsStep from '../multi-position/RequirementsStep';
import HiringProcessStep from '../multi-position/HiringProcessStep';
import CompanyCultureStep from '../multi-position/CompanyCultureStep';
import ChallengesStep from '../multi-position/ChallengesStep';

// Import types
import { MultiPosition, MultiPositionCompanyInfo, MultiPositionContactInfo, MultiPositionFormData } from '../multi-position/types';

const EnhancedMultiPositionSurvey: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedPositions, setSelectedPositions] = useState<number[]>([]);

  // Initialize enhanced form data
  const initialFormData: MultiPositionFormData = {
    companyInfo: {
      name: '', industry: '', size: '', website: '', location: '',
      description: '', workEnvironment: '', remotePolicy: '', companyValues: []
    },
    contactInfo: { name: '', email: '', phone: '', title: '' },
    positions: [],
    hiringChallenges: [],
    candidatePreferences: [],
    successMetrics: [],
    timeline: '',
    budget: '',
    specialInstructions: ''
  };

  // Step validation function
  const validateStep = useCallback((step: number, data: MultiPositionFormData): boolean => {
    switch (step) {
      case 0: // Company Info
        return !!(data.companyInfo.name && data.companyInfo.industry && 
                 data.companyInfo.size && data.companyInfo.location && 
                 data.companyInfo.description);
      case 1: // Contact Info
        return !!(data.contactInfo.name && data.contactInfo.email && data.contactInfo.title);
      case 2: // Position Details
        return data.positions.length > 0 && 
               data.positions.every(pos => pos.title && pos.department && pos.seniority);
      case 3: // Compensation
        return data.positions.every(pos => pos.currency && pos.salaryRange);
      case 4: // Requirements
        return data.positions.every(pos => pos.requiredSkills.length > 0 && pos.experienceYears);
      case 5: // Hiring Process
        return data.positions.every(pos => pos.urgency);
      case 6: // Company Culture
        return !!(data.companyInfo.workEnvironment && data.companyInfo.remotePolicy);
      case 7: // Challenges & Goals
        return true; // Optional step
      default:
        return true;
    }
  }, []);

  const {
    formData,
    currentStep,
    lastSaved,
    isAutoSaving,
    hasUnsavedChanges,
    completedSteps,
    updateFormData,
    nextStep,
    previousStep,
    goToStep,
    saveProgress,
    clearProgress,
    getCompletionPercentage,
    isFirstStep,
    isLastStep
  } = useEnhancedFormProgress(
    'enhanced-multi-position-survey',
    initialFormData,
    8,
    validateStep
  );

  const stepNames = [
    'Company Info',
    'Contact Details', 
    'Position Details',
    'Compensation',
    'Requirements',
    'Hiring Process',
    'Company Culture',
    'Challenges & Goals'
  ];

  // Position management with enhanced features
  const createEmptyPosition = (): MultiPosition => ({
    id: Date.now().toString(),
    title: '', department: '', seniority: '', employmentType: '', location: '',
    remotePolicy: '', requiredSkills: [], experienceYears: '', education: '',
    certifications: '', salaryRange: '', currency: 'USD', benefits: [],
    equityOffered: '', urgency: '', startDate: '', hiringProcess: [],
    interviewStages: '', teamSize: '', reportingStructure: '', additionalRequirements: ''
  });

  const updateCompanyInfo = useCallback((field: keyof MultiPositionCompanyInfo, value: string | string[]) => {
    updateFormData({
      companyInfo: { ...formData.companyInfo, [field]: value }
    });
  }, [formData.companyInfo, updateFormData]);

  const addCompanyValue = useCallback((value: string) => {
    updateFormData({
      companyInfo: {
        ...formData.companyInfo,
        companyValues: [...formData.companyInfo.companyValues, value]
      }
    });
  }, [formData.companyInfo, updateFormData]);

  const removeCompanyValue = useCallback((index: number) => {
    updateFormData({
      companyInfo: {
        ...formData.companyInfo,
        companyValues: formData.companyInfo.companyValues.filter((_, i) => i !== index)
      }
    });
  }, [formData.companyInfo, updateFormData]);

  const updateContactInfo = useCallback((field: keyof MultiPositionContactInfo, value: string) => {
    updateFormData({
      contactInfo: { ...formData.contactInfo, [field]: value }
    });
  }, [formData.contactInfo, updateFormData]);

  const updatePosition = useCallback((index: number, field: keyof MultiPosition, value: string | string[]) => {
    const updatedPositions = formData.positions.map((pos, i) => 
      i === index ? { ...pos, [field]: value } : pos
    );
    updateFormData({ positions: updatedPositions });
  }, [formData.positions, updateFormData]);

  const addPosition = useCallback(() => {
    if (formData.positions.length < 10) {
      updateFormData({
        positions: [...formData.positions, createEmptyPosition()]
      });
    }
  }, [formData.positions, updateFormData]);

  const removePosition = useCallback((index: number) => {
    updateFormData({
      positions: formData.positions.filter((_, i) => i !== index)
    });
    // Update selection if necessary
    setSelectedPositions(prev => prev.filter(i => i !== index).map(i => i > index ? i - 1 : i));
  }, [formData.positions, updateFormData]);

  // Bulk operations for positions
  const bulkFields = useMemo(() => [
    {
      key: 'department' as keyof MultiPosition,
      label: 'Department',
      type: 'select' as const,
      options: [
        { value: 'engineering', label: 'Engineering' },
        { value: 'design', label: 'Design' },
        { value: 'product', label: 'Product' },
        { value: 'marketing', label: 'Marketing' },
        { value: 'sales', label: 'Sales' },
        { value: 'hr', label: 'Human Resources' }
      ]
    },
    {
      key: 'remotePolicy' as keyof MultiPosition,
      label: 'Remote Policy',
      type: 'select' as const,
      options: [
        { value: 'fully-remote', label: 'Fully Remote' },
        { value: 'hybrid', label: 'Hybrid' },
        { value: 'office-only', label: 'Office Only' }
      ]
    },
    {
      key: 'currency' as keyof MultiPosition,
      label: 'Currency',
      type: 'select' as const,
      options: [
        { value: 'USD', label: 'USD' },
        { value: 'EUR', label: 'EUR' },
        { value: 'GBP', label: 'GBP' }
      ]
    }
  ], []);

  const positionTemplates = useMemo(() => [
    {
      name: 'Software Engineer Template',
      data: {
        department: 'engineering',
        seniority: 'mid',
        employmentType: 'full-time',
        remotePolicy: 'hybrid',
        requiredSkills: ['JavaScript', 'React', 'Node.js'],
        experienceYears: '3-5',
        education: 'bachelors',
        currency: 'USD'
      }
    },
    {
      name: 'Designer Template',
      data: {
        department: 'design',
        seniority: 'mid',
        employmentType: 'full-time',
        remotePolicy: 'fully-remote',
        requiredSkills: ['Figma', 'Adobe Creative Suite', 'UI/UX'],
        experienceYears: '2-4',
        education: 'bachelors',
        currency: 'USD'
      }
    }
  ], []);

  const handleBulkUpdate = useCallback((field: keyof MultiPosition, value: any, indices: number[]) => {
    const updatedPositions = formData.positions.map((pos, i) => 
      indices.includes(i) ? { ...pos, [field]: value } : pos
    );
    updateFormData({ positions: updatedPositions });
    toast.success(`Updated ${indices.length} positions`);
  }, [formData.positions, updateFormData]);

  const handleBulkCopy = useCallback((indices: number[]) => {
    const positionsToCopy = indices.map(i => ({
      ...formData.positions[i],
      id: Date.now().toString() + Math.random()
    }));
    updateFormData({
      positions: [...formData.positions, ...positionsToCopy]
    });
    toast.success(`Duplicated ${indices.length} positions`);
  }, [formData.positions, updateFormData]);

  const handleBulkDelete = useCallback((indices: number[]) => {
    const remainingPositions = formData.positions.filter((_, i) => !indices.includes(i));
    updateFormData({ positions: remainingPositions });
    setSelectedPositions([]);
    toast.success(`Deleted ${indices.length} positions`);
  }, [formData.positions, updateFormData]);

  const handleTemplateApply = useCallback((template: Partial<MultiPosition>, indices: number[]) => {
    const updatedPositions = formData.positions.map((pos, i) => 
      indices.includes(i) ? { ...pos, ...template } : pos
    );
    updateFormData({ positions: updatedPositions });
    toast.success(`Applied template to ${indices.length} positions`);
  }, [formData.positions, updateFormData]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke('process-multi-position-recruitment', {
        body: {
          submissionId: crypto.randomUUID(),
          ...formData,
          urgencyLevel: 'standard',
          totalPositions: formData.positions.length
        }
      });

      if (error) throw error;

      toast.success('Multi-position recruitment request submitted successfully!', {
        description: 'You will receive confirmation emails and updates shortly.'
      });

      clearProgress();
    } catch (error: any) {
      console.error('Error submitting:', error);
      toast.error('Failed to submit request', {
        description: error.message || 'Please try again later'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <CompanyInfoStep
            companyInfo={formData.companyInfo}
            updateCompanyInfo={updateCompanyInfo}
            addCompanyValue={addCompanyValue}
            removeCompanyValue={removeCompanyValue}
          />
        );
      case 1:
        return (
          <ContactInfoStep
            contactInfo={formData.contactInfo}
            updateContactInfo={updateContactInfo}
          />
        );
      case 2:
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5" />
                    Position Details
                  </span>
                  <Button
                    onClick={addPosition}
                    disabled={formData.positions.length >= 10}
                    size="sm"
                  >
                    Add Position
                  </Button>
                </CardTitle>
              </CardHeader>
            </Card>

            {formData.positions.length > 1 && (
              <BulkOperations
                items={formData.positions}
                selectedItems={selectedPositions}
                onSelectionChange={setSelectedPositions}
                onBulkUpdate={handleBulkUpdate}
                onBulkCopy={handleBulkCopy}
                onBulkDelete={handleBulkDelete}
                onTemplateApply={handleTemplateApply}
                itemDisplayName={(item, index) => item.title || `Position ${index + 1}`}
                bulkFields={bulkFields}
                templates={positionTemplates}
              />
            )}

            {formData.positions.map((position, index) => (
              <PositionCard
                key={position.id}
                position={position}
                index={index}
                updatePosition={updatePosition}
                removePosition={removePosition}
                canRemove={formData.positions.length > 1}
              />
            ))}

            {formData.positions.length >= 10 && (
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
            positions={formData.positions}
            updatePosition={updatePosition}
          />
        );
      case 4:
        return (
          <RequirementsStep
            positions={formData.positions}
            updatePosition={updatePosition}
          />
        );
      case 5:
        return (
          <HiringProcessStep
            positions={formData.positions}
            updatePosition={updatePosition}
          />
        );
      case 6:
        return (
          <CompanyCultureStep
            companyInfo={formData.companyInfo}
            updateCompanyInfo={updateCompanyInfo}
          />
        );
      case 7:
        return (
          <ChallengesStep
            formData={formData}
            updateFormData={updateFormData}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Enhanced Progress Header */}
      <Card>
        <CardHeader>
          <CardTitle className="text-center flex items-center justify-center gap-2">
            <Sparkles className="h-6 w-6" />
            Enhanced Multi-Position Recruitment Assessment
          </CardTitle>
          <EnhancedProgress
            currentStep={currentStep}
            totalSteps={stepNames.length}
            completedSteps={completedSteps}
            stepNames={stepNames}
            estimatedTimeRemaining={Math.max(0, (stepNames.length - currentStep - 1) * 2)}
            lastSaved={lastSaved}
            isAutoSaving={isAutoSaving}
            hasUnsavedChanges={hasUnsavedChanges}
            onStepClick={goToStep}
          />
        </CardHeader>
      </Card>

      {/* Step Content */}
      <div className="space-y-6">
        {renderStepContent()}
      </div>

      {/* Enhanced Navigation */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={previousStep}
                disabled={isFirstStep}
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
              
              {hasUnsavedChanges && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={saveProgress}
                  disabled={isAutoSaving}
                >
                  {isAutoSaving ? 'Saving...' : 'Save Now'}
                </Button>
              )}
            </div>

            <div className="text-center">
              <div className="text-sm text-muted-foreground">
                Progress: {getCompletionPercentage()}% complete
              </div>
            </div>

            {!isLastStep ? (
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

export default EnhancedMultiPositionSurvey;