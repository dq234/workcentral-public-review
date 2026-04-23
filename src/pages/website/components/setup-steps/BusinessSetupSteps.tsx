
import React from 'react';
import { setupSteps } from "../../constants/setup/steps";
import SetupStepDisplay from "../SetupStepDisplay";
import { BusinessFormData, VirtualOfficeData, DigitalToolsData, BusinessSetupSummary, CompanyRegistrationStatus } from '../../types/business-setup';

interface BusinessSetupStepsProps {
  currentStep: string;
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

const BusinessSetupSteps = ({
  currentStep,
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
}: BusinessSetupStepsProps) => {
  return (
    <div className="grid gap-8">
      {setupSteps.map((step, index) => {
        return (
          <SetupStepDisplay
            key={step.id}
            step={step}
            currentStep={currentStep}
            stepIndex={index}
            formData={formData}
            onInputChange={onInputChange}
            virtualOfficeData={virtualOfficeData}
            onVirtualOfficeChange={onVirtualOfficeChange}
            onDocumentUpload={onDocumentUpload}
            documentStatus={documentStatus}
            digitalToolsData={digitalToolsData}
            onDigitalToolsChange={onDigitalToolsChange}
            businessSummary={businessSummary}
            onSummaryChange={onSummaryChange}
            onNextStep={onNextStep}
            onNameAvailabilityCheck={onNameAvailabilityCheck}
            registrationStatus={registrationStatus}
            onRegistrationStatusChange={onRegistrationStatusChange}
          />
        );
      })}
    </div>
  );
};

export default BusinessSetupSteps;
