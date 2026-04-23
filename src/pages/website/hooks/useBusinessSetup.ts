
import { useState, useCallback } from "react";
import { toast } from "sonner";
import { useBusinessSetupState } from "./useBusinessSetupState";
import { useBusinessSetupHandlers } from "./useBusinessSetupHandlers";
import { useBusinessSetupValidation } from "./useBusinessSetupValidation";
import { useBusinessSetupDatabase } from "./useBusinessSetupDatabase";

export const useBusinessSetup = () => {
  const {
    currentStep,
    setCurrentStep,
    progress,
    setProgress,
    formData,
    setFormData,
    virtualOfficeData,
    setVirtualOfficeData,
    documentStatus,
    setDocumentStatus,
    digitalToolsData,
    setDigitalToolsData,
    businessSummary,
    setBusinessSummary,
    nameAvailability,
    setNameAvailability,
    registrationStatus,
    setRegistrationStatus
  } = useBusinessSetupState();

  // Input changes handler
  const handleInputChange = useCallback((e) => {
    if (!e || !e.target) {
      console.error("Event or event target is undefined");
      return;
    }
    
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  }, [setFormData]);

  // Database operations
  const { saveBusinessSetup } = useBusinessSetupDatabase();

  // Business setup handlers
  const {
    handleDocumentUpload,
    handleVirtualOfficeChange,
    handleDigitalToolsChange,
    handleSummaryChange,
    handleNameAvailabilityCheck,
    handleRegistrationStatusChange,
    findNextStepIndex
  } = useBusinessSetupHandlers(
    setDocumentStatus,
    setVirtualOfficeData,
    setDigitalToolsData,
    setBusinessSummary,
    setNameAvailability,
    registrationStatus,
    setRegistrationStatus
  );

  // Form validation
  const {
    validateRegistrationCheckForm,
    validateBusinessTypeForm,
    validateVirtualOfficeForm,
    validateRegistrationForm,
    validateDigitalToolsForm,
    validatePaymentForm
  } = useBusinessSetupValidation();

  return {
    // State
    currentStep,
    setCurrentStep,
    progress,
    setProgress,
    formData,
    virtualOfficeData,
    documentStatus,
    digitalToolsData,
    businessSummary,
    nameAvailability,
    registrationStatus,
    
    // Handlers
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
  };
};
