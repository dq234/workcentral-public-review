
import { useCallback } from "react";
import { toast } from "sonner";
import { setupSteps } from "../constants/setup/steps";
import { 
  BusinessFormData, 
  VirtualOfficeData, 
  DigitalToolsData, 
  BusinessSetupSummary,
  CompanyRegistrationStatus 
} from "../types/business-setup";

interface UseBusinessSetupNextStepProps {
  currentStep: string;
  setCurrentStep: (step: string) => void;
  setProgress: (progress: number) => void;
  validateRegistrationCheckForm: (registrationStatus: CompanyRegistrationStatus) => boolean;
  validateBusinessTypeForm: (
    registrationStatus: CompanyRegistrationStatus,
    formData: BusinessFormData, 
    virtualOfficeData: VirtualOfficeData, 
    documentStatus: Record<string, boolean>,
    digitalToolsData: DigitalToolsData,
    businessSummary: BusinessSetupSummary
  ) => boolean;
  validateVirtualOfficeForm: (
    registrationStatus: CompanyRegistrationStatus,
    formData: BusinessFormData, 
    virtualOfficeData: VirtualOfficeData, 
    documentStatus: Record<string, boolean>,
    digitalToolsData: DigitalToolsData,
    businessSummary: BusinessSetupSummary
  ) => boolean;
  validateRegistrationForm: (
    registrationStatus: CompanyRegistrationStatus,
    formData: BusinessFormData, 
    virtualOfficeData: VirtualOfficeData, 
    documentStatus: Record<string, boolean>,
    digitalToolsData: DigitalToolsData,
    businessSummary: BusinessSetupSummary
  ) => boolean;
  validateDigitalToolsForm: (
    registrationStatus: CompanyRegistrationStatus,
    formData: BusinessFormData, 
    virtualOfficeData: VirtualOfficeData, 
    documentStatus: Record<string, boolean>,
    digitalToolsData: DigitalToolsData,
    businessSummary: BusinessSetupSummary
  ) => boolean;
  validatePaymentForm: (
    registrationStatus: CompanyRegistrationStatus,
    formData: BusinessFormData, 
    virtualOfficeData: VirtualOfficeData, 
    documentStatus: Record<string, boolean>,
    digitalToolsData: DigitalToolsData,
    businessSummary: BusinessSetupSummary
  ) => boolean;
  saveBusinessSetup: (
    registrationStatus: CompanyRegistrationStatus,
    formData: BusinessFormData, 
    virtualOfficeData: VirtualOfficeData, 
    documentStatus: Record<string, boolean>,
    digitalToolsData: DigitalToolsData,
    businessSummary: BusinessSetupSummary
  ) => Promise<any>;
  findNextStepIndex: (currentIndex: number, registrationStatus: CompanyRegistrationStatus) => number;
  registrationStatus: CompanyRegistrationStatus;
  formData: BusinessFormData;
  virtualOfficeData: VirtualOfficeData;
  documentStatus: Record<string, boolean>;
  digitalToolsData: DigitalToolsData;
  businessSummary: BusinessSetupSummary;
}

export const useBusinessSetupNextStep = ({
  currentStep,
  setCurrentStep,
  setProgress,
  validateRegistrationCheckForm,
  validateBusinessTypeForm,
  validateVirtualOfficeForm,
  validateRegistrationForm,
  validateDigitalToolsForm,
  validatePaymentForm,
  saveBusinessSetup,
  findNextStepIndex,
  registrationStatus,
  formData,
  virtualOfficeData,
  documentStatus,
  digitalToolsData,
  businessSummary
}: UseBusinessSetupNextStepProps) => {
  
  const handleNextStep = useCallback(async () => {
    let isValid = true;

    // Validate the current step
    if (currentStep === "registration-check") {
      isValid = validateRegistrationCheckForm(registrationStatus);
      
      // Extra validation for requiring company type selection when not registered
      if (isValid && !registrationStatus.isRegistered && !registrationStatus.companyType) {
        toast.error("Please select a company formation option to proceed");
        return;
      }
    } else if (currentStep === "business-name") {
      isValid = formData.businessName?.trim().length > 0;
      if (!isValid) {
        toast.error("Please enter a business name");
        return;
      }
    } else if (currentStep === "business-type") {
      isValid = validateBusinessTypeForm(
        registrationStatus, 
        formData, 
        virtualOfficeData, 
        documentStatus, 
        digitalToolsData, 
        businessSummary
      );
    } else if (currentStep === "virtual-office") {
      isValid = validateVirtualOfficeForm(
        registrationStatus, 
        formData, 
        virtualOfficeData, 
        documentStatus, 
        digitalToolsData, 
        businessSummary
      );
    } else if (currentStep === "registration") {
      isValid = validateRegistrationForm(
        registrationStatus, 
        formData, 
        virtualOfficeData, 
        documentStatus, 
        digitalToolsData, 
        businessSummary
      );
    } else if (currentStep === "digital-setup") {
      isValid = validateDigitalToolsForm(
        registrationStatus, 
        formData, 
        virtualOfficeData, 
        documentStatus, 
        digitalToolsData, 
        businessSummary
      );
    } else if (currentStep === "payment") {
      isValid = validatePaymentForm(
        registrationStatus, 
        formData, 
        virtualOfficeData, 
        documentStatus, 
        digitalToolsData, 
        businessSummary
      );
    }

    if (!isValid) return;

    try {
      await saveBusinessSetup(
        registrationStatus,
        formData,
        virtualOfficeData,
        documentStatus,
        digitalToolsData,
        businessSummary
      );
      
      const currentIndex = setupSteps.findIndex((step) => step.id === currentStep);
      
      // Handle step skipping based on registration status
      if (currentIndex < setupSteps.length - 1) {
        let nextIndex = findNextStepIndex(currentIndex, registrationStatus);
        
        // Skip business name and type steps if already registered
        if (currentStep === "registration-check" && registrationStatus.isRegistered) {
          // Find index of virtual-office step
          const virtualOfficeIndex = setupSteps.findIndex(step => step.id === "virtual-office");
          nextIndex = virtualOfficeIndex;
        }
        
        // For registered companies, allow skipping virtual office step
        if (currentStep === "virtual-office" && registrationStatus.isRegistered) {
          const skipVirtualOffice = window.confirm("Would you like to skip the Virtual Office setup?");
          if (skipVirtualOffice) {
            // Find index of registration/document management step
            const registrationIndex = setupSteps.findIndex(step => step.id === "registration");
            nextIndex = registrationIndex;
          }
        }
        
        const nextStep = setupSteps[nextIndex];
        setCurrentStep(nextStep.id);
        setProgress(((nextIndex) / (setupSteps.length - 1)) * 100);

        // Mark current step as completed
        setupSteps[currentIndex].completed = true;
      } else if (currentStep === "payment") {
        // This is the final step
        setupSteps[currentIndex].completed = true;
        setProgress(100);
        
        toast.success("Business setup completed successfully!");
      }

      toast.success("Progress saved successfully");
    } catch (error) {
      console.error("Error in handleNextStep:", error);
      toast.error("Failed to save progress. Please try again.");
    }
  }, [
    currentStep,
    setCurrentStep,
    setProgress,
    validateRegistrationCheckForm,
    validateBusinessTypeForm,
    validateVirtualOfficeForm,
    validateRegistrationForm,
    validateDigitalToolsForm,
    validatePaymentForm,
    saveBusinessSetup,
    findNextStepIndex,
    registrationStatus,
    formData,
    virtualOfficeData,
    documentStatus,
    digitalToolsData,
    businessSummary
  ]);

  return { handleNextStep };
};
