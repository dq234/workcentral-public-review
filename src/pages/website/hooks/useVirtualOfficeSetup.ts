
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { virtualOfficePlans } from "../constants/setup/virtual-office";

export const useVirtualOfficeSetup = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [isTermsChecked, setIsTermsChecked] = useState(false);
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [documentUploads, setDocumentUploads] = useState({
    businessRegistration: null as File | null,
    identification: null as File | null,
    utilityBill: null as File | null,
    businessLogo: null as File | null,
  });
  const [agreementSigned, setAgreementSigned] = useState(false);
  
  const navigate = useNavigate();
  const { toast } = useToast();

  const progress = currentStep === 1 ? 25 : currentStep === 2 ? 50 : currentStep === 3 ? 75 : 100;

  const handlePlanChange = (plan: string) => {
    setSelectedPlan(plan);
  };

  const handleBillingCycleChange = (cycle: string) => {
    setBillingCycle(cycle);
  };

  const handleBusinessNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBusinessName(e.target.value);
  };

  const handleTermsCheck = (checked: boolean) => {
    setIsTermsChecked(checked);
  };

  const handleDocumentUpload = (documentType: keyof typeof documentUploads, file: File | null) => {
    setDocumentUploads(prev => ({
      ...prev,
      [documentType]: file
    }));
  };

  const handleAgreementSign = (signed: boolean) => {
    setAgreementSigned(signed);
  };

  const handleNext = () => {
    if (currentStep === 1 && !selectedPlan) {
      toast({
        title: "Select a Plan",
        description: "Please select a virtual office plan to continue.",
      });
      return;
    }

    if (currentStep === 2 && !businessName) {
      toast({
        title: "Enter Business Name",
        description: "Please enter your business name to continue.",
      });
      return;
    }

    if (currentStep === 3) {
      // Document validation
      const requiredDocs = ['businessRegistration', 'identification', 'utilityBill'];
      const missingDocs = requiredDocs.filter(
        doc => !documentUploads[doc as keyof typeof documentUploads]
      );

      if (missingDocs.length > 0) {
        toast({
          title: "Required Documents Missing",
          description: "Please upload all required documents to continue.",
        });
        return;
      }

      if (!agreementSigned) {
        toast({
          title: "Agreement Not Signed",
          description: "Please sign the service agreement to continue.",
        });
        return;
      }
    }

    if (currentStep === 4 && !isTermsChecked) {
      toast({
        title: "Accept Terms",
        description: "Please accept the terms and conditions to continue.",
      });
      return;
    }

    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      // Store subscription data
      const paymentData = {
        plan: selectedPlan,
        billingCycle,
        businessName,
        documentUploads: Object.keys(documentUploads).filter(
          key => !!documentUploads[key as keyof typeof documentUploads]
        ),
        agreementSigned
      };
      
      localStorage.setItem('virtualOfficePayment', JSON.stringify(paymentData));
      
      // Proceed to payment page with all necessary details
      navigate("/payment", { 
        state: { 
          amount: getSelectedPlanPrice(),
          orderId: `vo-${Date.now()}`,
          orderDescription: `Virtual Office ${selectedPlan.charAt(0).toUpperCase() + selectedPlan.slice(1)} Plan`,
          customerName: businessName,
          customerEmail: "",  // Will be filled from auth if available
          billingCycle,
          serviceType: "virtual-office",
          planDetails: {
            id: selectedPlan,
            billingCycle
          }
        } 
      });
    }
  };

  const getSelectedPlanPrice = () => {
    const planDetails = virtualOfficePlans.find(plan => plan.id === selectedPlan);
    if (!planDetails) return 0;
    
    return billingCycle === 'monthly' 
      ? planDetails.monthlyPrice 
      : planDetails.yearlyPrice;
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return {
    currentStep,
    progress,
    selectedPlan,
    businessName,
    isTermsChecked,
    billingCycle,
    documentUploads,
    agreementSigned,
    handlePlanChange,
    handleBillingCycleChange,
    handleBusinessNameChange,
    handleTermsCheck,
    handleDocumentUpload,
    handleAgreementSign,
    handleNext,
    handleBack
  };
};
