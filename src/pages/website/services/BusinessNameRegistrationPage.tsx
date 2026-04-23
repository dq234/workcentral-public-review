import React from 'react';
import { useLocation } from 'react-router-dom';
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { EnhancedBreadcrumbSEO } from '@/components/seo/EnhancedBreadcrumbSEO';
import { InternalLinkingStrategy } from '@/components/seo/InternalLinkingStrategy';
import { ServiceFAQSection } from '@/components/seo/ServiceFAQSection';
import { LocalCitationBuilder } from '@/components/seo/LocalCitationBuilder';
import { ReviewSchemaMarkup } from '@/components/seo/ReviewSchemaMarkup';
import { SITE_URL } from '@/config/urls';

const BusinessNameRegistrationPage = () => {
  const location = useLocation();

  const faqs = [
    {
      question: "What is business name registration in Nigeria?",
      answer: "Business name registration is the process of officially registering your business name with the Corporate Affairs Commission (CAC) to legally operate as a sole proprietorship or partnership in Nigeria."
    },
    {
      question: "How long does business name registration take?",
      answer: "Business name registration typically takes 3-5 business days. We handle the entire process including name search, documentation, and CAC submission on your behalf."
    },
    {
      question: "What documents are required for business name registration?",
      answer: "You need valid identification (national ID, international passport, or driver's license), passport photographs, proof of address, and business description details."
    },
    {
      question: "What's the difference between business name and company registration?",
      answer: "Business name registration is for sole proprietorships and partnerships, while company registration creates a separate legal entity. We can help you choose the right structure for your needs."
    },
    {
      question: "Can I upgrade from business name to company later?",
      answer: "Yes, you can convert your registered business name to a limited liability company later. We provide seamless conversion services when you're ready to upgrade."
    }
  ];

  const businessLocation = {
    name: "WorkCentral Business Name Registration",
    address: "Nigeria Wide Service",
    city: "Lagos",
    state: "Lagos State",
    country: "Nigeria",
    phone: "+234 2018880236",
    email: "names@workcentral.io",
    website: `${SITE_URL}/business-name-registration`
  };

  return (
    <>
      <ComprehensiveSEO
        title="Business Name Registration Nigeria | CAC Name Registration | WorkCentral"
        description="Register your business name with CAC in 3-5 days. Complete name search, documentation, and registration services for sole proprietorships and partnerships in Nigeria."
        keywords={[
          "business name registration",
          "business name registration nigeria",
          "cac business name registration",
          "register business name",
          "sole proprietorship registration",
          "partnership registration nigeria",
          "business name search"
        ]}
        canonicalUrl={`${SITE_URL}/business-name-registration`}
      />

      <LocalCitationBuilder business={businessLocation} />
      <ReviewSchemaMarkup />
      
      <div className="min-h-screen pt-16">
        <EnhancedBreadcrumbSEO 
          items={[
            { name: 'Home', href: '/' },
            { name: 'Services', href: '/services' },
            { name: 'Business Name Registration', href: '/business-name-registration' }
          ]}
        />
        
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-6">Business Name Registration in Nigeria</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Officially register your business name with CAC and start operating legally as a sole proprietorship or partnership in Nigeria.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Fast Processing</h3>
                <p className="text-muted-foreground mb-4">
                  Complete business name registration in just 3-5 business days with our streamlined process.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Quick name search</li>
                  <li>✓ Fast documentation</li>
                  <li>✓ Express processing</li>
                </ul>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Legal Compliance</h3>
                <p className="text-muted-foreground mb-4">
                  Ensure your business operates within Nigerian law with proper CAC registration and documentation.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ CAC compliant</li>
                  <li>✓ Legal protection</li>
                  <li>✓ Official documentation</li>
                </ul>
              </div>
            </div>

            <div className="bg-blue-50 p-8 rounded-lg mb-12">
              <h2 className="text-2xl font-bold mb-6">Business Name Registration Process</h2>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center mx-auto mb-3">1</div>
                  <h4 className="font-semibold mb-2">Name Search</h4>
                  <p className="text-sm text-muted-foreground">Check name availability</p>
                </div>
                <div className="text-center">
                  <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center mx-auto mb-3">2</div>
                  <h4 className="font-semibold mb-2">Documentation</h4>
                  <p className="text-sm text-muted-foreground">Prepare required documents</p>
                </div>
                <div className="text-center">
                  <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center mx-auto mb-3">3</div>
                  <h4 className="font-semibold mb-2">CAC Submission</h4>
                  <p className="text-sm text-muted-foreground">Submit to Corporate Affairs</p>
                </div>
                <div className="text-center">
                  <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center mx-auto mb-3">4</div>
                  <h4 className="font-semibold mb-2">Certificate</h4>
                  <p className="text-sm text-muted-foreground">Receive registration certificate</p>
                </div>
              </div>
            </div>

            <div className="bg-primary/5 p-8 rounded-lg text-center">
              <h2 className="text-2xl font-bold mb-4">Register Your Business Name Today</h2>
              <p className="text-muted-foreground mb-6">
                Start your entrepreneurial journey with proper business name registration
              </p>
              <button className="bg-primary text-white px-8 py-3 rounded-lg font-medium hover:bg-primary/90">
                Start Registration
              </button>
            </div>
          </div>
        </div>

        <InternalLinkingStrategy currentPage="business-name-registration" />
        
        <ServiceFAQSection 
          title="Business Name Registration FAQs"
          faqs={faqs}
          serviceName="business name registration"
        />
      </div>
    </>
  );
};

export default BusinessNameRegistrationPage;
