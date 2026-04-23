import React from 'react';
import { useLocation } from 'react-router-dom';
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { EnhancedBreadcrumbSEO } from '@/components/seo/EnhancedBreadcrumbSEO';
import { InternalLinkingStrategy } from '@/components/seo/InternalLinkingStrategy';
import { ServiceFAQSection } from '@/components/seo/ServiceFAQSection';
import { LocalCitationBuilder } from '@/components/seo/LocalCitationBuilder';
import { ReviewSchemaMarkup } from '@/components/seo/ReviewSchemaMarkup';
import { LocalSEOSchema } from '@/components/seo/LocalSEOSchema';
import { SITE_URL } from '@/config/urls';

const BusinessSetupAbujaPage = () => {
  const location = useLocation();

  const faqs = [
    {
      question: "Why should I set up my business in Abuja?",
      answer: "Abuja offers unique advantages as Nigeria's capital including proximity to government agencies, federal contracts, diplomatic missions, and regulatory bodies. It's ideal for businesses targeting government sector."
    },
    {
      question: "What are the requirements for business setup in Abuja?",
      answer: "Business setup in Abuja follows standard Nigerian requirements plus FCT-specific permits. We handle CAC registration, FCT permits, tax registration, and regulatory compliance."
    },
    {
      question: "How long does business setup take in Abuja?",
      answer: "Complete business setup in Abuja typically takes 7-14 days including company registration, permits, tax registration, and bank account setup. We expedite the process through our local expertise."
    },
    {
      question: "Do you assist with government contracts in Abuja?",
      answer: "Yes, we provide guidance on government procurement processes, help with vendor registration, and connect you with relevant agencies for federal contract opportunities."
    },
    {
      question: "What ongoing support do you provide in Abuja?",
      answer: "Our Abuja support includes regulatory compliance, annual returns, tax filing, permit renewals, and business advisory services to help you navigate the capital's business landscape."
    }
  ];

  const businessLocation = {
    name: "WorkCentral Business Setup (Servicing Abuja)",
    address: "5 Alhaji Tokan Street, Alaka Estate, Surulere",
    city: "Lagos",
    state: "Lagos State",
    country: "Nigeria",
    phone: "+234 7043303377",
    email: "bookings@workcentral.ng",
    website: `${SITE_URL}/business-setup-abuja`
  };

  const locations = [
    {
      name: "WorkCentral Alaka Estate Hub (HQ)",
      address: {
        streetAddress: "5 Alhaji Tokan Street, Alaka Estate, Surulere",
        addressLocality: "Lagos",
        addressRegion: "Lagos State",
        addressCountry: "Nigeria"
      },
      geo: {
        latitude: 6.5024,
        longitude: 3.3580
      },
      telephone: "+234 7043303377",
      email: "bookings@workcentral.ng"
    }
  ];

  return (
    <>
      <ComprehensiveSEO
        title="Business Setup Abuja | Company Registration FCT | WorkCentral"
        description="Setup your business in Nigeria's capital. Complete company registration, FCT permits, government liaison, and regulatory compliance services in Abuja."
        keywords={[
          "business setup abuja",
          "company registration abuja",
          "business registration fct",
          "abuja business services",
          "government contractor registration",
          "federal business setup",
          "abuja company formation"
        ]}
        canonicalUrl={`${SITE_URL}/business-setup-abuja`}
      />

      <LocalCitationBuilder business={businessLocation} />
      <LocalSEOSchema 
        locations={locations}
        businessName="WorkCentral"
        businessType="Business Setup Services"
        description="Complete business setup and registration services in Abuja"
        website={SITE_URL}
        services={["Business Registration", "Company Formation", "Government Liaison"]}
      />
      <ReviewSchemaMarkup />
      
      <div className="min-h-screen pt-16">
        <EnhancedBreadcrumbSEO 
          items={[
            { name: 'Home', href: '/' },
            { name: 'Services', href: '/services' },
            { name: 'Business Setup Abuja', href: '/business-setup-abuja' }
          ]}
        />
        
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-6">Business Setup Services in Abuja</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Establish your business in Nigeria's capital with our comprehensive setup services designed for the Federal Capital Territory.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Capital Advantage</h3>
                <p className="text-muted-foreground mb-4">
                  Position your business in Nigeria's seat of power with direct access to government agencies and federal opportunities.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Government proximity</li>
                  <li>✓ Federal contracts</li>
                  <li>✓ Diplomatic access</li>
                </ul>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Complete Setup</h3>
                <p className="text-muted-foreground mb-4">
                  End-to-end business registration and setup services with FCT-specific expertise and compliance.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ CAC registration</li>
                  <li>✓ FCT permits</li>
                  <li>✓ Regulatory compliance</li>
                </ul>
              </div>
            </div>

            <div className="bg-primary/5 p-8 rounded-lg text-center">
              <h2 className="text-2xl font-bold mb-4">Setup Your Business in Nigeria's Capital</h2>
              <p className="text-muted-foreground mb-6">
                Take advantage of Abuja's strategic position for your business growth
              </p>
              <button className="bg-primary text-white px-8 py-3 rounded-lg font-medium hover:bg-primary/90">
                Start Setup Process
              </button>
            </div>
          </div>
        </div>

        <InternalLinkingStrategy currentPage="business-setup-abuja" />
        
        <ServiceFAQSection 
          title="Business Setup Abuja FAQs"
          faqs={faqs}
          serviceName="business setup in Abuja"
        />
      </div>
    </>
  );
};

export default BusinessSetupAbujaPage;
