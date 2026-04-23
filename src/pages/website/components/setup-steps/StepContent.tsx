import React from 'react';
import { CardContent } from "@/components/ui/card";
import BusinessTypeForm from '../BusinessTypeForm';
import RegistrationCheckForm from '../RegistrationCheckForm';
import RegistrationForm from '../RegistrationForm';
import VirtualOfficeForm from '../VirtualOfficeForm';
import DigitalToolsForm from '../DigitalToolsForm';
import BusinessNameCheck from '../BusinessNameCheck';
import PaymentSummary from '../PaymentSummary';
import { 
  BusinessFormData, 
  VirtualOfficeData, 
  DigitalToolsData, 
  CompanyRegistrationStatus,
  BusinessSetupSummary
} from '../../types/business-setup';

interface StepContentProps {
  stepId: string;
  formData: BusinessFormData;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  virtualOfficeData: VirtualOfficeData;
  onVirtualOfficeChange: (data: Partial<VirtualOfficeData>) => void;
  onDocumentUpload: (documentType: string, file: File | null) => void;
  documentStatus: Record<string, boolean>;
  digitalToolsData: DigitalToolsData;
  onDigitalToolsChange: (data: Partial<DigitalToolsData>) => void;
  onNextStep: () => void;
  onNameAvailabilityCheck: (businessName: string) => Promise<void>;
  registrationStatus: CompanyRegistrationStatus;
  onRegistrationStatusChange: (status: CompanyRegistrationStatus) => void;
  businessSummary: BusinessSetupSummary;
  onSummaryChange: (data: Partial<BusinessSetupSummary>) => void;
}

const StepContent: React.FC<StepContentProps> = ({
  stepId,
  formData,
  onInputChange,
  virtualOfficeData,
  onVirtualOfficeChange,
  onDocumentUpload,
  documentStatus,
  digitalToolsData,
  onDigitalToolsChange,
  onNextStep,
  onNameAvailabilityCheck,
  registrationStatus,
  onRegistrationStatusChange,
  businessSummary,
  onSummaryChange,
}) => {
  switch (stepId) {
    case 'registration-check':
      return (
        <CardContent className="pt-6">
          <RegistrationCheckForm
            registrationStatus={registrationStatus}
            onStatusChange={onRegistrationStatusChange}
            onNext={onNextStep}
          />
        </CardContent>
      );
    case 'business-name':
      return (
        <CardContent className="pt-6">
          <BusinessNameCheck
            businessName={formData?.businessName || ""}
            onNameCheck={onNameAvailabilityCheck}
            onInputChange={onInputChange}
            registrationStatus={registrationStatus}
            onSelectSuggestion={(suggestion) => {
              if (onInputChange) {
                // Create a synthetic event to pass to the input change handler
                const event = {
                  target: {
                    name: 'businessName',
                    value: suggestion
                  }
                } as React.ChangeEvent<HTMLInputElement>;
                onInputChange(event);
              }
            }}
          />
        </CardContent>
      );
    case 'business-type':
      return (
        <CardContent className="pt-6">
          <BusinessTypeForm 
            formData={formData || {}}
            onChange={onInputChange}
            onSubmit={onNextStep}
          />
        </CardContent>
      );
    case 'virtual-office':
      return (
        <CardContent className="pt-6">
          <VirtualOfficeForm
            selectedPlan={virtualOfficeData?.plan || ""}
            onPlanChange={(plan) => {
              onVirtualOfficeChange({ plan });
            }}
          />
        </CardContent>
      );
    case 'registration':
      return (
        <CardContent className="pt-6">
          <RegistrationForm
            onDocumentUpload={onDocumentUpload}
            documentStatus={documentStatus || {}}
            registrationStatus={registrationStatus}
          />
        </CardContent>
      );
    case 'digital-setup':
      return (
        <CardContent className="pt-6">
          <DigitalToolsForm
            tools={digitalToolsData || {
              email: false,
              website: false,
              crm: false,
              accounting: false,
              marketingTools: false
            }}
            onToolsChange={onDigitalToolsChange}
          />
        </CardContent>
      );
    case 'payment':
      return (
        <CardContent className="pt-6">
          <PaymentSummary
            amount={businessSummary?.totalCost || 0}
            onComplete={() => {
              onNextStep();
            }}
            orderId={`BS-${Date.now()}`}
            orderDescription="Business Setup Services"
            customerName={formData?.businessName || ""}
            customerEmail={formData?.contactEmail || formData?.email_address || ""}
            selectedServices={businessSummary?.selectedServices || []}
            onAmountChange={(amount) => {
              if (onSummaryChange) {
                onSummaryChange({ totalCost: amount });
              }
            }}
          />
        </CardContent>
      );
    default:
      return <CardContent className="pt-6">Step content not found</CardContent>;
  }
};

export default StepContent;
