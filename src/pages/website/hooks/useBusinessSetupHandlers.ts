
import { useState, useCallback } from "react";
import { CompanyRegistrationStatus, BusinessNameCheckResult } from "../types/business-setup";
import { toast } from "sonner";
import { calculateRegistrationCost } from "../constants/setup/business-setup-pricing";

export const useBusinessSetupHandlers = (
  setDocumentStatus: React.Dispatch<React.SetStateAction<Record<string, boolean>>>,
  setVirtualOfficeData: React.Dispatch<React.SetStateAction<any>>,
  setDigitalToolsData: React.Dispatch<React.SetStateAction<any>>,
  setBusinessSummary: React.Dispatch<React.SetStateAction<any>>,
  setNameAvailability: React.Dispatch<React.SetStateAction<BusinessNameCheckResult | null>>,
  registrationStatus: CompanyRegistrationStatus,
  setRegistrationStatus: React.Dispatch<React.SetStateAction<CompanyRegistrationStatus>>
) => {
  const handleDocumentUpload = useCallback((documentType: string, file: File | null) => {
    setDocumentStatus(prev => ({
      ...prev,
      [documentType]: !!file
    }));
    toast.success(`${documentType} uploaded successfully`);
  }, [setDocumentStatus]);

  const handleVirtualOfficeChange = useCallback((data: Partial<any>) => {
    setVirtualOfficeData(prev => ({
      ...prev,
      ...data
    }));
  }, [setVirtualOfficeData]);

  const handleDigitalToolsChange = useCallback((data: Partial<any>) => {
    setDigitalToolsData(prev => ({
      ...prev,
      ...data
    }));
  }, [setDigitalToolsData]);

  const handleSummaryChange = useCallback((data: Partial<any>) => {
    setBusinessSummary(prev => ({
      ...prev,
      ...data
    }));
  }, [setBusinessSummary]);

  const handleNameAvailabilityCheck = useCallback(async (businessName: string) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      const isAvailable = businessName.toLowerCase() !== "taken";
      const suggestions = isAvailable ? [] : ["NewName1", "NewName2", "NewName3"];

      setNameAvailability({
        available: isAvailable,
        suggestions: suggestions,
      });

      if (isAvailable) {
        toast.success("Business name is available!");
      } else {
        toast.error("Business name is not available. Please choose another name.");
      }
    } catch (error) {
      console.error("Error checking name availability:", error);
      toast.error("Failed to check name availability. Please try again.");
    }
  }, [setNameAvailability]);

  const handleRegistrationStatusChange = useCallback((status: CompanyRegistrationStatus) => {
    setRegistrationStatus(status);
    
    // Update cost based on registration status and company type
    setBusinessSummary(prev => {
      const updatedServices = [...(prev.selectedServices || [])];
      const registrationIndex = updatedServices.findIndex(service => 
        service.name.includes("Registration") || service.name.includes("Document")
      );
      
      if (registrationIndex !== -1) {
        updatedServices.splice(registrationIndex, 1);
      }
      
      const cost = calculateRegistrationCost(status.isRegistered, undefined, true, status);
      const serviceName = status.isRegistered 
        ? "Document Management" 
        : status.companyType 
          ? `${status.companyType.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')} Registration` 
          : "Business Registration";
      
      updatedServices.push({
        name: serviceName,
        price: cost
      });
      
      // Recalculate total cost
      const totalCost = updatedServices.reduce((sum, service) => sum + service.price, 0);
      
      return {
        ...prev,
        selectedServices: updatedServices,
        totalCost
      };
    });
    
  }, [setRegistrationStatus, setBusinessSummary]);

  const findNextStepIndex = useCallback((currentIndex: number, registrationStatus: CompanyRegistrationStatus) => {
    // If already registered, we can skip the next step (likely the business name step)
    if (registrationStatus.isRegistered && currentIndex === 0) {
      return currentIndex + 2;
    }
    return currentIndex + 1;
  }, []);

  return {
    handleDocumentUpload,
    handleVirtualOfficeChange,
    handleDigitalToolsChange,
    handleSummaryChange,
    handleNameAvailabilityCheck,
    handleRegistrationStatusChange,
    findNextStepIndex
  };
};
