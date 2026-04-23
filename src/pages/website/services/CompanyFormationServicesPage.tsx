import React from 'react';
import { useLocation } from 'react-router-dom';
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { EnhancedBreadcrumbSEO } from '@/components/seo/EnhancedBreadcrumbSEO';
import { InternalLinkingStrategy } from '@/components/seo/InternalLinkingStrategy';
import { ServiceFAQSection } from '@/components/seo/ServiceFAQSection';
import { LocalCitationBuilder } from '@/components/seo/LocalCitationBuilder';
import { ReviewSchemaMarkup } from '@/components/seo/ReviewSchemaMarkup';
import { SITE_URL } from '@/config/urls';

const CompanyFormationServicesPage = () => {
  const location = useLocation();

  const faqs = [
    {
      question: "What types of companies can you help form in Nigeria?",
      answer: "We assist with forming Limited Liability Companies (LLC), Public Limited Companies (PLC), Limited by Guarantee, and other corporate structures recognized under Nigerian law."
    },
    {
      question: "What is included in your company formation service?",
      answer: "Our comprehensive service includes name reservation, preparation of incorporation documents, CAC registration, tax registration, and post-incorporation compliance setup."
    },
    {
      question: "How long does company formation take in Nigeria?",
      answer: "Complete company formation typically takes 7-14 business days, depending on the complexity and type of company. We expedite the process through our expertise and relationships."
    },
    {
      question: "What are the minimum requirements for company formation?",
      answer: "Requirements include minimum 2 shareholders/directors, registered office address, authorized share capital (minimum ₦100,000), and completion of incorporation documents."
    },
    {
      question: "Do you provide ongoing corporate services after formation?",
      answer: "Yes, we offer comprehensive post-formation services including corporate secretarial services, annual returns, board resolutions, and ongoing regulatory compliance."
    }
  ];

  const businessLocation = {
    name: "WorkCentral Company Formation Services",
    address: "Nigeria Wide Service",
    city: "Lagos",
    state: "Lagos State",
    country: "Nigeria",
    phone: "+234 2018880236",
    email: "formation@workcentral.io",
    website: `${SITE_URL}/company-formation-services`
  };

  return (
    <>
      <ComprehensiveSEO
        title="Company Formation Services Nigeria | Corporate Registration | WorkCentral"
        description="Professional company formation services in Nigeria. We handle LLC, PLC, and corporate registration with CAC, tax setup, and ongoing compliance support."
        keywords={[
          "company formation nigeria",
          "company formation services",
          "corporate registration nigeria",
          "llc registration nigeria",
          "business incorporation nigeria",
          "company setup services",
          "professional company formation"
        ]}
        canonicalUrl={`${SITE_URL}/company-formation-services`}
      />

      <LocalCitationBuilder business={businessLocation} />
      <ReviewSchemaMarkup />
      
      <div className="min-h-screen pt-16">
        <EnhancedBreadcrumbSEO 
          items={[
            { name: 'Home', href: '/' },
            { name: 'Services', href: '/services' },
            { name: 'Company Formation Services', href: '/company-formation-services' }
          ]}
        />
        
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-6">Professional Company Formation Services</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Expert company formation services for all types of Nigerian corporate entities with complete legal compliance and ongoing support.
            </p>
            
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Limited Liability Company</h3>
                <p className="text-muted-foreground mb-4">
                  Form an LLC with limited liability protection and flexible business structure.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Limited liability</li>
                  <li>✓ 2-50 shareholders</li>
                  <li>✓ Flexible management</li>
                </ul>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Public Limited Company</h3>
                <p className="text-muted-foreground mb-4">
                  Establish a PLC for larger businesses with public investment capabilities.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Public investment</li>
                  <li>✓ Minimum 7 shareholders</li>
                  <li>✓ Stock exchange listing</li>
                </ul>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Limited by Guarantee</h3>
                <p className="text-muted-foreground mb-4">
                  Perfect for NGOs, associations, and non-profit organizations.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Non-profit structure</li>
                  <li>✓ No share capital</li>
                  <li>✓ Charitable purposes</li>
                </ul>
              </div>
            </div>

            <div className="bg-blue-50 p-8 rounded-lg mb-12">
              <h2 className="text-2xl font-bold mb-6">Company Formation Process</h2>
              <div className="grid md:grid-cols-5 gap-4">
                <div className="text-center">
                  <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center mx-auto mb-3">1</div>
                  <h4 className="font-semibold mb-2">Consultation</h4>
                  <p className="text-sm text-muted-foreground">Business structure advice</p>
                </div>
                <div className="text-center">
                  <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center mx-auto mb-3">2</div>
                  <h4 className="font-semibold mb-2">Name Reserve</h4>
                  <p className="text-sm text-muted-foreground">Company name reservation</p>
                </div>
                <div className="text-center">
                  <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center mx-auto mb-3">3</div>
                  <h4 className="font-semibold mb-2">Documentation</h4>
                  <p className="text-sm text-muted-foreground">Legal document preparation</p>
                </div>
                <div className="text-center">
                  <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center mx-auto mb-3">4</div>
                  <h4 className="font-semibold mb-2">Registration</h4>
                  <p className="text-sm text-muted-foreground">CAC submission & approval</p>
                </div>
                <div className="text-center">
                  <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center mx-auto mb-3">5</div>
                  <h4 className="font-semibold mb-2">Compliance</h4>
                  <p className="text-sm text-muted-foreground">Tax & regulatory setup</p>
                </div>
              </div>
            </div>

            <div className="bg-primary/5 p-8 rounded-lg text-center">
              <h2 className="text-2xl font-bold mb-4">Start Your Company Formation Today</h2>
              <p className="text-muted-foreground mb-6">
                Professional company formation with expert guidance and ongoing support
              </p>
              <button className="bg-primary text-white px-8 py-3 rounded-lg font-medium hover:bg-primary/90">
                Begin Formation
              </button>
            </div>
          </div>
        </div>

        <InternalLinkingStrategy currentPage="company-formation-services" />
        
        <ServiceFAQSection 
          title="Company Formation Services FAQs"
          faqs={faqs}
          serviceName="company formation"
        />
      </div>
    </>
  );
};

export default CompanyFormationServicesPage;
