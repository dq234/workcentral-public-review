
import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import VirtualOfficeForm from "./components/VirtualOfficeForm";
import VirtualOfficeSteps from "./components/virtual-office/VirtualOfficeSteps";
import VirtualOfficeDescription from "./components/virtual-office/VirtualOfficeDescription";
import BusinessDetailsStep from "./components/virtual-office/BusinessDetailsStep";
import DocumentUploadStep from "./components/virtual-office/DocumentUploadStep";
import OrderSummaryStep from "./components/virtual-office/OrderSummaryStep";
import StepNavigation from "./components/virtual-office/StepNavigation";
import { useVirtualOfficeSetup } from "./hooks/useVirtualOfficeSetup";

const VirtualOfficePage: React.FC = () => {
  const {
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
  } = useVirtualOfficeSetup();

  return (
    <div className="container max-w-4xl mx-auto py-12">
      <VirtualOfficeSteps currentStep={currentStep} progress={progress} />

      {/* Virtual Office Description Section - Only shown in step 1 */}
      {currentStep === 1 && <VirtualOfficeDescription />}

      <Card className="shadow-lg rounded-lg">
        <CardHeader>
          <CardTitle>Step {currentStep} of 4</CardTitle>
          <CardDescription>
            {currentStep === 1
              ? "Choose your virtual office plan."
              : currentStep === 2
              ? "Enter your business details."
              : currentStep === 3
              ? "Upload verification documents and sign agreement."
              : "Review and confirm your details."}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          {currentStep === 1 && (
            <VirtualOfficeForm 
              selectedPlan={selectedPlan} 
              onPlanChange={handlePlanChange}
              billingCycle={billingCycle}
              onBillingCycleChange={handleBillingCycleChange}
            />
          )}

          {currentStep === 2 && (
            <BusinessDetailsStep 
              businessName={businessName}
              onBusinessNameChange={handleBusinessNameChange}
            />
          )}

          {currentStep === 3 && (
            <DocumentUploadStep 
              documentUploads={documentUploads}
              agreementSigned={agreementSigned}
              onDocumentUpload={handleDocumentUpload}
              onAgreementSign={handleAgreementSign}
            />
          )}

          {currentStep === 4 && (
            <OrderSummaryStep 
              selectedPlan={selectedPlan}
              billingCycle={billingCycle}
              businessName={businessName}
              isTermsChecked={isTermsChecked}
              onTermsCheck={handleTermsCheck}
            />
          )}
        </CardContent>
        <StepNavigation 
          currentStep={currentStep}
          onNext={handleNext}
          onBack={handleBack}
        />
      </Card>
    </div>
  );
};

export default VirtualOfficePage;
