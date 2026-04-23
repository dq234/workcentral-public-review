import { 
  BusinessFormData, 
  VirtualOfficeData, 
  DigitalToolsData, 
  BusinessSetupSummary,
  CompanyRegistrationStatus
} from "../types/business-setup";
import { toast } from "sonner";

export const useBusinessSetupValidation = () => {
  // Validate the registration check form
  const validateRegistrationCheckForm = (registrationStatus: CompanyRegistrationStatus) => {
    // Check if the user has made a selection
    if (registrationStatus.isRegistered === undefined) {
      toast.error("Please select whether your company is already registered");
      return false;
    }
    
    // If not registered, company type is required
    if (!registrationStatus.isRegistered && !registrationStatus.companyType) {
      toast.error("Please select a company formation option to proceed");
      return false;
    }
    
    return true;
  };
  
  // Validate the business type form
  const validateBusinessTypeForm = (
    registrationStatus: CompanyRegistrationStatus,
    formData: BusinessFormData, 
    virtualOfficeData: VirtualOfficeData, 
    documentStatus: Record<string, boolean>,
    digitalToolsData: DigitalToolsData,
    businessSummary: BusinessSetupSummary
  ) => {
    if (!formData.industry || !formData.structure) {
      toast.error("Please select both an industry and a business structure");
      return false;
    }
    return true;
  };
  
  // Validate the virtual office form
  const validateVirtualOfficeForm = (
    registrationStatus: CompanyRegistrationStatus,
    formData: BusinessFormData, 
    virtualOfficeData: VirtualOfficeData, 
    documentStatus: Record<string, boolean>,
    digitalToolsData: DigitalToolsData,
    businessSummary: BusinessSetupSummary
  ) => {
    if (!virtualOfficeData.plan) {
      toast.error("Please select a virtual office plan");
      return false;
    }
    return true;
  };
  
  // Validate the registration form with enhanced KYC requirements
  const validateRegistrationForm = (
    registrationStatus: CompanyRegistrationStatus,
    formData: BusinessFormData, 
    virtualOfficeData: VirtualOfficeData, 
    documentStatus: Record<string, boolean>,
    digitalToolsData: DigitalToolsData,
    businessSummary: BusinessSetupSummary
  ) => {
    const companyType = registrationStatus.companyType || 'business-name';
    
    // Define required documents based on company type
    const getRequiredDocuments = (type: string): string[] => {
      switch (type) {
        case 'business-name':
          return ['id-proprietor', 'passport-photo-proprietor', 'business-address-proof'];
        case 'limited-company':
          return ['id-directors', 'passport-photos', 'registered-office-proof'];
        case 'public-company':
          return ['id-directors-shareholders', 'passport-photos-all', 'company-secretary-credentials', 'registered-office-proof'];
        case 'incorporated-trustees':
          return ['id-trustees', 'passport-photos-trustees', 'organization-constitution', 'trustees-appointment-minutes'];
        default:
          return [];
      }
    };
    
    const requiredDocs = getRequiredDocuments(companyType);
    const uploadedDocs = Object.keys(documentStatus).filter(key => documentStatus[key]);
    
    // Check if all required documents are uploaded
    const missingDocs = requiredDocs.filter(doc => !documentStatus[doc]);
    
    if (missingDocs.length > 0) {
      toast.error(`Please upload the following required documents: ${missingDocs.join(', ')}`);
      return false;
    }
    
    // Check if at least the minimum required documents are uploaded
    if (uploadedDocs.length < Math.min(2, requiredDocs.length)) {
      toast.error("Please upload at least the essential KYC documents to proceed");
      return false;
    }
    
    return true;
  };
  
  // Validate the digital tools form
  const validateDigitalToolsForm = (
    registrationStatus: CompanyRegistrationStatus,
    formData: BusinessFormData, 
    virtualOfficeData: VirtualOfficeData, 
    documentStatus: Record<string, boolean>,
    digitalToolsData: DigitalToolsData,
    businessSummary: BusinessSetupSummary
  ) => {
    // At least one digital tool should be selected
    const hasAtLeastOneTool = Object.values(digitalToolsData).some(value => value);
    
    if (!hasAtLeastOneTool) {
      toast.error("Please select at least one digital tool");
      return false;
    }
    return true;
  };
  
  // Validate the payment form
  const validatePaymentForm = (
    registrationStatus: CompanyRegistrationStatus,
    formData: BusinessFormData, 
    virtualOfficeData: VirtualOfficeData, 
    documentStatus: Record<string, boolean>,
    digitalToolsData: DigitalToolsData,
    businessSummary: BusinessSetupSummary
  ) => {
    if (!businessSummary.paymentOption) {
      toast.error("Please select a payment option");
      return false;
    }
    
    if (businessSummary.totalCost <= 0) {
      toast.error("The total cost appears to be invalid");
      return false;
    }
    
    return true;
  };
  
  return {
    validateRegistrationCheckForm,
    validateBusinessTypeForm,
    validateVirtualOfficeForm,
    validateRegistrationForm,
    validateDigitalToolsForm,
    validatePaymentForm
  };
};
