
import React from 'react';
import { Card } from "@/components/ui/card";
import { SetupStep, BusinessFormData, VirtualOfficeData, DigitalToolsData, BusinessSetupSummary, CompanyRegistrationStatus } from '../types/business-setup';
import StepHeader from './setup-steps/StepHeader';
import StepContent from './setup-steps/StepContent';
import StepFooter from './setup-steps/StepFooter';

interface SetupStepDisplayProps {
  step: SetupStep;
  currentStep: string;
  stepIndex: number;
  formData: BusinessFormData;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  virtualOfficeData: VirtualOfficeData;
  onVirtualOfficeChange: (data: Partial<VirtualOfficeData>) => void;
  onDocumentUpload: (documentType: string, file: File | null) => void;
  documentStatus: Record<string, boolean>;
  digitalToolsData: DigitalToolsData;
  onDigitalToolsChange: (data: Partial<DigitalToolsData>) => void;
  businessSummary: BusinessSetupSummary;
  onSummaryChange: (data: Partial<BusinessSetupSummary>) => void;
  onNextStep: () => void;
  onNameAvailabilityCheck: (businessName: string) => Promise<void>;
  registrationStatus: CompanyRegistrationStatus;
  onRegistrationStatusChange: (status: CompanyRegistrationStatus) => void;
}

const SetupStepDisplay: React.FC<SetupStepDisplayProps> = ({
  step,
  currentStep,
  stepIndex,
  formData,
  onInputChange,
  virtualOfficeData,
  onVirtualOfficeChange,
  onDocumentUpload,
  documentStatus,
  digitalToolsData,
  onDigitalToolsChange,
  businessSummary,
  onSummaryChange,
  onNextStep,
  onNameAvailabilityCheck,
  registrationStatus,
  onRegistrationStatusChange
}) => {
  const isCurrentStep = step.id === currentStep;
  const isFinalStep = step.id === 'payment';

  return (
    <div className={`rounded-lg overflow-hidden ${isCurrentStep ? '' : 'opacity-60'}`}>
      <Card className={`border ${isCurrentStep ? 'shadow-md' : 'border-dashed'}`}>
        <StepHeader 
          step={step} 
          stepIndex={stepIndex} 
        />
        
        {isCurrentStep && (
          <>
            <StepContent
              stepId={step.id}
              formData={formData}
              onInputChange={onInputChange}
              virtualOfficeData={virtualOfficeData}
              onVirtualOfficeChange={onVirtualOfficeChange}
              onDocumentUpload={onDocumentUpload}
              documentStatus={documentStatus}
              digitalToolsData={digitalToolsData}
              onDigitalToolsChange={onDigitalToolsChange}
              onNextStep={onNextStep}
              onNameAvailabilityCheck={onNameAvailabilityCheck}
              registrationStatus={registrationStatus}
              onRegistrationStatusChange={onRegistrationStatusChange}
              businessSummary={businessSummary}
              onSummaryChange={onSummaryChange}
            />
            <StepFooter 
              onNextStep={onNextStep} 
              isFinalStep={isFinalStep}
              currentStepId={step.id}
            />
          </>
        )}
      </Card>
    </div>
  );
};

export default SetupStepDisplay;
