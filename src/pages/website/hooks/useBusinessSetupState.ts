
import { useState } from "react";
import { 
  BusinessFormData, 
  VirtualOfficeData, 
  DigitalToolsData, 
  BusinessSetupSummary,
  CompanyRegistrationStatus,
  BusinessNameCheckResult
} from "../types/business-setup";

export const useBusinessSetupState = () => {
  const [currentStep, setCurrentStep] = useState<string>("registration-check");
  const [progress, setProgress] = useState(0);
  const [registrationStatus, setRegistrationStatus] = useState<CompanyRegistrationStatus>({
    isRegistered: false
  });
  const [formData, setFormData] = useState<BusinessFormData>({
    businessName: "",
    industry: "",
    structure: "",
    description: "",
    country: "",
  });
  const [virtualOfficeData, setVirtualOfficeData] = useState<VirtualOfficeData>({
    plan: "",
    address: "",
    mailHandling: false,
    phoneService: false,
    receptionService: false,
  });
  const [documentStatus, setDocumentStatus] = useState<Record<string, boolean>>({
    "ein-form": false,
    "articles": false,
    "operating-agreement": false,
  });
  const [digitalToolsData, setDigitalToolsData] = useState<DigitalToolsData>({
    email: false,
    website: false,
    crm: false,
    accounting: false,
    marketingTools: false,
  });
  const [businessSummary, setBusinessSummary] = useState<BusinessSetupSummary>({
    totalCost: 0,
    selectedServices: [],
    paymentOption: "",
  });
  const [nameAvailability, setNameAvailability] = useState<BusinessNameCheckResult | null>(null);

  return {
    // Step progression
    currentStep,
    setCurrentStep,
    progress,
    setProgress,
    
    // Form data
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
    
    // Additional state
    nameAvailability,
    setNameAvailability,
    registrationStatus,
    setRegistrationStatus,
  };
};
