import { toast } from "sonner";
import { useBusinessSetup } from "@/pages/website/hooks/useBusinessSetup";
import BusinessSetupIntro from "@/pages/website/components/setup-steps/BusinessSetupIntro";
import BusinessSetupProgress from "@/pages/website/components/setup-steps/BusinessSetupProgress";
import BusinessSetupSteps from "@/pages/website/components/setup-steps/BusinessSetupSteps";
import { useBusinessSetupNextStep } from "@/pages/website/hooks/useBusinessSetupNextStep";
import { BusinessSetupService } from "@/services/business-setup/BusinessSetupService";
import { useEffect, useState } from "react";

const BusinessSetupPage = () => {
  const [availableServices, setAvailableServices] = useState<any[]>([]);

  useEffect(() => {
    const loadServices = async () => {
      try {
        const services = await BusinessSetupService.getAllServices();
        setAvailableServices(services);
      } catch (error) {
        console.error('Error loading services:', error);
        toast.error('Failed to load available services');
      }
    };
    loadServices();
  }, []);

  const {
    currentStep,
    setCurrentStep,
    progress,
    setProgress,
    formData,
    virtualOfficeData,
    documentStatus,
    digitalToolsData,
    businessSummary,
    registrationStatus,
    handleInputChange,
    saveBusinessSetup,
    validateRegistrationCheckForm,
    validateBusinessTypeForm,
    validateVirtualOfficeForm,
    validateRegistrationForm,
    validateDigitalToolsForm,
    validatePaymentForm,
    handleDocumentUpload,
    handleVirtualOfficeChange,
    handleDigitalToolsChange,
    handleSummaryChange,
    handleNameAvailabilityCheck,
    handleRegistrationStatusChange,
    findNextStepIndex,
  } = useBusinessSetup();

  // Use our new custom hook for the next step logic
  const { handleNextStep } = useBusinessSetupNextStep({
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
  });

  return (
    <div className="min-h-screen pt-16 pb-16">
      <div className="container mx-auto">
        <div className="max-w-4xl mx-auto">
          <BusinessSetupIntro />
          <BusinessSetupProgress progress={progress} />
          <BusinessSetupSteps
            currentStep={currentStep}
            formData={formData}
            onInputChange={handleInputChange}
            virtualOfficeData={virtualOfficeData}
            onVirtualOfficeChange={handleVirtualOfficeChange}
            onDocumentUpload={handleDocumentUpload}
            documentStatus={documentStatus}
            digitalToolsData={digitalToolsData}
            onDigitalToolsChange={handleDigitalToolsChange}
            businessSummary={businessSummary}
            onSummaryChange={handleSummaryChange}
            onNextStep={handleNextStep}
            onNameAvailabilityCheck={handleNameAvailabilityCheck}
            registrationStatus={registrationStatus}
            onRegistrationStatusChange={handleRegistrationStatusChange}
          />
        </div>
      </div>
    </div>
  );
};

export default BusinessSetupPage;
