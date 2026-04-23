import React from 'react';
import { useLocation } from 'react-router-dom';
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { EnhancedBreadcrumbSEO } from '@/components/seo/EnhancedBreadcrumbSEO';
import { InternalLinkingStrategy } from '@/components/seo/InternalLinkingStrategy';
import { ServiceFAQSection } from '@/components/seo/ServiceFAQSection';
import { LocalCitationBuilder } from '@/components/seo/LocalCitationBuilder';
import { ReviewSchemaMarkup } from '@/components/seo/ReviewSchemaMarkup';
import { SITE_URL } from '@/config/urls';

const StartupRegistrationNigeriaPage = () => {
  const location = useLocation();

  const faqs = [
    {
      question: "What makes startup registration different from regular company registration?",
      answer: "Startup registration includes specialized support for tech companies, innovation-focused businesses, and growth-stage companies including investor readiness, intellectual property guidance, and startup-specific compliance."
    },
    {
      question: "Do you help with investor readiness during registration?",
      answer: "Yes, we structure your company for future investment rounds, assist with shareholder agreements, option pools, and ensure your corporate structure is investor-friendly from day one."
    },
    {
      question: "What startup incentives are available in Nigeria?",
      answer: "We help you access Nigerian startup incentives including tax holidays, grants, and support programs offered by NITDA, BOI, and other government agencies supporting innovation."
    },
    {
      question: "Can you help with intellectual property protection?",
      answer: "Absolutely! We assist with trademark registration, patent applications, and IP strategy to protect your startup's innovations and brand assets during the registration process."
    },
    {
      question: "What ongoing support do startups need after registration?",
      answer: "Startups benefit from specialized support including investor relations, compliance monitoring, fundraising preparation, corporate governance, and scaling legal structures as you grow."
    }
  ];

  const businessLocation = {
    name: "WorkCentral Startup Registration Nigeria",
    address: "Nigeria Wide Service",
    city: "Lagos",
    state: "Lagos State",
    country: "Nigeria",
    phone: "+234 2018880236",
    email: "startups@workcentral.io",
    website: `${SITE_URL}/startup-registration-nigeria`
  };

  return (
    <>
      <ComprehensiveSEO
        title="Startup Registration Nigeria | Tech Company Registration | WorkCentral"
        description="Specialized startup registration services in Nigeria. Investor-ready structures, IP protection, government incentives, and growth-focused legal compliance for tech companies."
        keywords={[
          "startup registration nigeria",
          "tech company registration",
          "startup business registration",
          "innovation company registration",
          "investor ready registration",
          "nigeria startup registration",
          "tech startup formation"
        ]}
        canonicalUrl={`${SITE_URL}/startup-registration-nigeria`}
      />

      <LocalCitationBuilder business={businessLocation} />
      <ReviewSchemaMarkup />
      
      <div className="min-h-screen pt-16">
        <EnhancedBreadcrumbSEO 
          items={[
            { name: 'Home', href: '/' },
            { name: 'Services', href: '/services' },
            { name: 'Startup Registration Nigeria', href: '/startup-registration-nigeria' }
          ]}
        />
        
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-6">Startup Registration in Nigeria</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Register your startup in Nigeria in days, not months. Complete CAC registration for tech startups, e-commerce businesses, and innovative companies.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Investor-Ready Structure</h3>
                <p className="text-muted-foreground mb-4">
                  We structure your startup for future funding rounds with proper shareholding, option pools, and investor-friendly terms.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Equity structure planning</li>
                  <li>✓ Option pool setup</li>
                  <li>✓ Investor agreements</li>
                </ul>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Innovation Support</h3>
                <p className="text-muted-foreground mb-4">
                  Access startup incentives, IP protection, and government support programs for innovation-driven businesses.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Government incentives</li>
                  <li>✓ IP protection</li>
                  <li>✓ Tax optimization</li>
                </ul>
              </div>
            </div>

            <div className="bg-green-50 p-8 rounded-lg mb-12">
              <h2 className="text-2xl font-bold mb-6">Startup Registration Benefits</h2>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-semibold mb-3 text-green-800">Growth Ready</h4>
                  <ul className="space-y-2 text-sm">
                    <li>• Scalable legal structure</li>
                    <li>• Future-proof compliance</li>
                    <li>• Expansion-ready setup</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-3 text-green-800">Funding Prepared</h4>
                  <ul className="space-y-2 text-sm">
                    <li>• Investor documentation</li>
                    <li>• Due diligence ready</li>
                    <li>• Professional structure</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-3 text-green-800">Innovation Focus</h4>
                  <ul className="space-y-2 text-sm">
                    <li>• Tech-friendly setup</li>
                    <li>• IP strategy included</li>
                    <li>• Digital-first approach</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-primary/5 p-8 rounded-lg text-center">
              <h2 className="text-2xl font-bold mb-4">Launch Your Startup Fast</h2>
              <p className="text-muted-foreground mb-6">
                Complete startup registration in 7-14 days with all required documentation
              </p>
              <button className="bg-primary text-white px-8 py-3 rounded-lg font-medium hover:bg-primary/90">
                Start Registration - Launch Fast
              </button>
            </div>
          </div>
        </div>

        <InternalLinkingStrategy currentPage="startup-registration-nigeria" />
        
        <ServiceFAQSection 
          title="Startup Registration Nigeria FAQs"
          faqs={faqs}
          serviceName="startup registration"
        />
      </div>
    </>
  );
};

export default StartupRegistrationNigeriaPage;
