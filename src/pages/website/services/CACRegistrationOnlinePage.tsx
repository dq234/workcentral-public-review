import React from 'react';
import { useLocation } from 'react-router-dom';
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { EnhancedBreadcrumbSEO } from '@/components/seo/EnhancedBreadcrumbSEO';
import { InternalLinkingStrategy } from '@/components/seo/InternalLinkingStrategy';
import { ServiceFAQSection } from '@/components/seo/ServiceFAQSection';
import { LocalCitationBuilder } from '@/components/seo/LocalCitationBuilder';
import { ReviewSchemaMarkup } from '@/components/seo/ReviewSchemaMarkup';
import { SITE_URL } from '@/config/urls';

const CACRegistrationOnlinePage = () => {
  const location = useLocation();

  const faqs = [
    {
      question: "How long does online CAC registration take?",
      answer: "With our streamlined online CAC registration process, most companies are registered within 24-48 hours. We handle all documentation and follow-up with CAC on your behalf."
    },
    {
      question: "What documents are required for online CAC registration?",
      answer: "You need valid ID (international passport, driver's license, or national ID), passport photographs, proof of address, and company details. We'll guide you through the complete document checklist."
    },
    {
      question: "Can foreigners register companies online through CAC?",
      answer: "Yes, foreign investors can register Nigerian companies online. We assist with additional requirements including minimum share capital and compliance with foreign investment regulations."
    },
    {
      question: "What is the cost of online CAC registration?",
      answer: "Our online CAC registration packages start from competitive rates and include government fees, legal documentation, and post-registration support. Contact us for current pricing."
    },
    {
      question: "Do you provide post-registration services after CAC registration?",
      answer: "Yes, we offer comprehensive post-registration services including tax registration (FIRS), business permits, bank account opening assistance, and ongoing compliance support."
    }
  ];

  const businessLocation = {
    name: "WorkCentral CAC Registration Services",
    address: "Multiple Nigeria Locations",
    city: "Lagos",
    state: "Lagos State",
    country: "Nigeria",
    phone: "+234 2018880236",
    email: "cac@workcentral.io",
    website: `${SITE_URL}/cac-registration-online`
  };

  return (
    <>
      <ComprehensiveSEO
        title="CAC Registration Online Nigeria | Company Registration 24hrs | WorkCentral"
        description="Register your company online with CAC in 24-48 hours. Complete documentation, government liaison, and post-registration support. Start your Nigerian business today."
        keywords={[
          "cac registration online",
          "online company registration nigeria",
          "cac registration 24 hours",
          "company registration online",
          "register business online nigeria",
          "cac online portal",
          "fast company registration"
        ]}
        canonicalUrl={`${SITE_URL}/cac-registration-online`}
      />

      <LocalCitationBuilder business={businessLocation} />
      <ReviewSchemaMarkup />
      
      <div className="min-h-screen pt-16">
        <EnhancedBreadcrumbSEO 
          items={[
            { name: 'Home', href: '/' },
            { name: 'Services', href: '/services' },
            { name: 'CAC Registration Online', href: '/cac-registration-online' }
          ]}
        />
        
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-6">CAC Registration Online - Fast & Secure</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Register your company with the Corporate Affairs Commission (CAC) online in 24-48 hours through our streamlined digital process.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">24-Hour Registration</h3>
                <p className="text-muted-foreground mb-4">
                  Fast-track your business registration with our efficient online CAC registration process.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Express processing</li>
                  <li>✓ Digital documentation</li>
                  <li>✓ Real-time updates</li>
                </ul>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Complete Support</h3>
                <p className="text-muted-foreground mb-4">
                  End-to-end assistance from name search to certificate collection and beyond.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Name availability check</li>
                  <li>✓ Document preparation</li>
                  <li>✓ Government liaison</li>
                </ul>
              </div>
            </div>

            <div className="bg-blue-50 p-8 rounded-lg mb-12">
              <h2 className="text-2xl font-bold mb-6">Online CAC Registration Process</h2>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center mx-auto mb-3">1</div>
                  <h4 className="font-semibold mb-2">Name Search</h4>
                  <p className="text-sm text-muted-foreground">Check company name availability</p>
                </div>
                <div className="text-center">
                  <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center mx-auto mb-3">2</div>
                  <h4 className="font-semibold mb-2">Documentation</h4>
                  <p className="text-sm text-muted-foreground">Prepare and submit documents</p>
                </div>
                <div className="text-center">
                  <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center mx-auto mb-3">3</div>
                  <h4 className="font-semibold mb-2">CAC Processing</h4>
                  <p className="text-sm text-muted-foreground">Government review and approval</p>
                </div>
                <div className="text-center">
                  <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center mx-auto mb-3">4</div>
                  <h4 className="font-semibold mb-2">Certificate</h4>
                  <p className="text-sm text-muted-foreground">Receive incorporation documents</p>
                </div>
              </div>
            </div>

            <div className="bg-primary/5 p-8 rounded-lg text-center">
              <h2 className="text-2xl font-bold mb-4">Start Your CAC Registration Online Today</h2>
              <p className="text-muted-foreground mb-6">
                Join thousands of businesses registered through our online CAC portal
              </p>
              <button className="bg-primary text-white px-8 py-3 rounded-lg font-medium hover:bg-primary/90">
                Begin Registration
              </button>
            </div>
          </div>
        </div>

        <InternalLinkingStrategy currentPage="cac-registration-online" />
        
        <ServiceFAQSection 
          title="CAC Registration Online FAQs"
          faqs={faqs}
          serviceName="online CAC registration"
        />
      </div>
    </>
  );
};

export default CACRegistrationOnlinePage;
