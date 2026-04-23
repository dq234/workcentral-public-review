import React from 'react';
import { useLocation } from 'react-router-dom';
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { EnhancedBreadcrumbSEO } from '@/components/seo/EnhancedBreadcrumbSEO';
import { InternalLinkingStrategy } from '@/components/seo/InternalLinkingStrategy';
import { ServiceFAQSection } from '@/components/seo/ServiceFAQSection';
import { LocalCitationBuilder } from '@/components/seo/LocalCitationBuilder';
import { ReviewSchemaMarkup } from '@/components/seo/ReviewSchemaMarkup';
import { toast } from "sonner";
import { SITE_URL } from '@/config/urls';
import { useBusinessSetup } from "../hooks/useBusinessSetup";
import BusinessSetupIntro from "../components/setup-steps/BusinessSetupIntro";
import BusinessSetupProgress from "../components/setup-steps/BusinessSetupProgress";
import BusinessSetupSteps from "../components/setup-steps/BusinessSetupSteps";
import { useBusinessSetupNextStep } from "../hooks/useBusinessSetupNextStep";

const BusinessSetupPage = () => {
  const location = useLocation();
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

  const faqs = [
    {
      question: "How long does business registration take in Nigeria?",
      answer: "With WorkCentral, complete business registration takes 7-14 business days, including CAC approval, tax registration, and all necessary documentation."
    },
    {
      question: "What documents do I need for company registration?",
      answer: "You'll need valid ID, passport photographs, proof of address, memorandum and articles of association, and other supporting documents which we'll guide you through."
    },
    {
      question: "Can foreigners register a business in Nigeria?",
      answer: "Yes, foreign investors can register businesses in Nigeria. We assist with all requirements including minimum capital requirements and compliance procedures."
    },
    {
      question: "What's included in your business setup package?",
      answer: "Our comprehensive package includes company registration, tax registration, business bank account assistance, virtual office setup, and ongoing compliance support."
    },
    {
      question: "Do you provide ongoing business support after registration?",
      answer: "Yes, we offer ongoing support including tax filing, annual returns, compliance monitoring, and business advisory services to help your company grow."
    }
  ];

  const businessLocation = {
    name: "WorkCentral Business Setup Services",
    address: "Business District",
    city: "Lagos",
    state: "Lagos State",
    country: "Nigeria",
    phone: "+234 2018880236",
    email: "setup@workcentral.io",
    website: `${SITE_URL}/business-setup`
  };

  return (
    <>
      <ComprehensiveSEO
        title="Business Registration & Setup Nigeria | CAC Registration | WorkCentral"
        description="Complete business registration and setup services in Nigeria. CAC registration, tax registration, bank account setup, and ongoing compliance. Start your business in 7-14 days."
        keywords={[
          "business registration nigeria",
          "company registration nigeria", 
          "cac registration",
          "business setup nigeria",
          "company formation nigeria",
          "business registration lagos",
          "startup registration nigeria"
        ]}
        canonicalUrl={`${SITE_URL}/business-setup`}
      />

      <LocalCitationBuilder business={businessLocation} />
      <ReviewSchemaMarkup />
      
      <div className="min-h-screen pt-16">
        <EnhancedBreadcrumbSEO 
          items={[
            { name: 'Home', href: '/' },
            { name: 'Services', href: '/services' },
            { name: 'Business Setup', href: '/business-setup' }
          ]}
        />
        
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

        <InternalLinkingStrategy currentPage="business-setup" />
        
        <ServiceFAQSection 
          title="Business Setup FAQs"
          faqs={faqs}
          serviceName="business setup"
        />
      </div>
    </>
  );
};

export default BusinessSetupPage;
