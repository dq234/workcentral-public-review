import React from "react";
import { useLocation } from 'react-router-dom';
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { EnhancedBreadcrumbSEO } from '@/components/seo/EnhancedBreadcrumbSEO';
import { InternalLinkingStrategy } from '@/components/seo/InternalLinkingStrategy';
import { ServiceFAQSection } from '@/components/seo/ServiceFAQSection';
import { LocalCitationBuilder } from '@/components/seo/LocalCitationBuilder';
import { ReviewSchemaMarkup } from '@/components/seo/ReviewSchemaMarkup';
import { SITE_URL } from '@/config/urls';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import VirtualOfficeForm from "../components/VirtualOfficeForm";
import VirtualOfficeSteps from "../components/virtual-office/VirtualOfficeSteps";
import VirtualOfficeDescription from "../components/virtual-office/VirtualOfficeDescription";
import BusinessDetailsStep from "../components/virtual-office/BusinessDetailsStep";
import DocumentUploadStep from "../components/virtual-office/DocumentUploadStep";
import OrderSummaryStep from "../components/virtual-office/OrderSummaryStep";
import StepNavigation from "../components/virtual-office/StepNavigation";
import { useVirtualOfficeSetup } from "../hooks/useVirtualOfficeSetup";

const VirtualOfficePage: React.FC = () => {
  const location = useLocation();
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

  const faqs = [
    {
      question: "What is a virtual office service?",
      answer: "A virtual office provides your business with a professional address, mail handling, and phone services without the cost of renting physical office space."
    },
    {
      question: "Can I use a virtual office address for company registration?",
      answer: "Yes, our virtual office addresses are fully compliant for CAC company registration and business licensing in Nigeria."
    },
    {
      question: "What locations do you offer virtual offices in?",
      answer: "We offer virtual office services in premium locations across Lagos, Abuja, and Port Harcourt with plans to expand to other major Nigerian cities."
    },
    {
      question: "How quickly can I get my virtual office set up?",
      answer: "Your virtual office can be activated within 24 hours of completing the registration and payment process."
    },
    {
      question: "Do you provide mail forwarding services?",
      answer: "Yes, we offer comprehensive mail handling including receiving, scanning, and forwarding services as part of our virtual office packages."
    }
  ];

  const businessLocation = {
    name: "WorkCentral Virtual Office Services",
    address: "Business District",
    city: "Lagos",
    state: "Lagos State", 
    country: "Nigeria",
    phone: "+234 2018880236",
    email: "info@workcentral.io",
    website: `${SITE_URL}/virtual-office`
  };

  return (
    <>
      <ComprehensiveSEO
        title="Virtual Office Services Nigeria | Professional Business Address | WorkCentral"
        description="Get a prestigious virtual office address in Lagos, Abuja, Port Harcourt. Professional mail handling, phone services, and meeting room access. Perfect for business registration and professional image."
        keywords={[
          "virtual office nigeria",
          "virtual office lagos",
          "virtual office abuja", 
          "business address nigeria",
          "professional address lagos",
          "virtual office services",
          "mail handling nigeria",
          "business registration address"
        ]}
        canonicalUrl={`${SITE_URL}/virtual-office`}
      />

      <LocalCitationBuilder business={businessLocation} />
      <ReviewSchemaMarkup />
      
      <div className="min-h-screen pt-16">
        <EnhancedBreadcrumbSEO 
          items={[
            { name: 'Home', href: '/' },
            { name: 'Services', href: '/services' },
            { name: 'Virtual Office', href: '/virtual-office' }
          ]}
        />
        
        <div className="container max-w-4xl mx-auto py-12">
          <VirtualOfficeSteps currentStep={currentStep} progress={progress} />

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

        <InternalLinkingStrategy currentPage="virtual-office" />
        
        <ServiceFAQSection 
          title="Virtual Office FAQs"
          faqs={faqs}
          serviceName="virtual office"
        />
      </div>
    </>
  );
};

export default VirtualOfficePage;
