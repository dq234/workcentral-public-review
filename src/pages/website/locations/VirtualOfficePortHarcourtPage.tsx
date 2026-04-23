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

const VirtualOfficePortHarcourtPage = () => {
  const location = useLocation();

  const faqs = [
    {
      question: "Why choose Port Harcourt for your virtual office?",
      answer: "Port Harcourt is Nigeria's oil capital and a major business hub in the South-South region. A virtual office here positions your business in the heart of Nigeria's energy sector."
    },
    {
      question: "Can I use Port Harcourt virtual office for oil & gas business registration?",
      answer: "Absolutely! Our Port Harcourt addresses are perfect for oil & gas companies, engineering firms, and businesses targeting the energy sector in Rivers State."
    },
    {
      question: "What Port Harcourt areas do you serve?",
      answer: "We provide virtual office services in key Port Harcourt business districts including GRA, Trans-Amadi, and other commercial areas."
    },
    {
      question: "How do you handle mail for Port Harcourt virtual offices?",
      answer: "We offer comprehensive mail services including local collection, digital scanning, and forwarding to anywhere in Nigeria or internationally."
    },
    {
      question: "Are there networking opportunities in Port Harcourt?",
      answer: "Yes, our Port Harcourt location offers access to business networking events, meeting rooms, and connections within the local business community."
    }
  ];

  const businessLocation = {
    name: "WorkCentral Virtual Office (Servicing Port Harcourt)",
    address: "5 Alhaji Tokan Street, Alaka Estate, Surulere",
    city: "Lagos",
    state: "Lagos State",
    country: "Nigeria",
    phone: "+234 7043303377",
    email: "bookings@workcentral.ng",
    website: `${SITE_URL}/virtual-office-port-harcourt`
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
        title="Virtual Office Port Harcourt | Business Address Rivers State | WorkCentral"
        description="Establish your business in Nigeria's oil capital with virtual office services in Port Harcourt. Professional address, mail handling, and meeting facilities."
        keywords={[
          "virtual office port harcourt",
          "business address port harcourt",
          "virtual office rivers state",
          "port harcourt business center",
          "oil and gas virtual office",
          "professional address rivers state"
        ]}
        canonicalUrl={`${SITE_URL}/virtual-office-port-harcourt`}
      />

      <LocalCitationBuilder business={businessLocation} />
      <LocalSEOSchema 
        locations={locations}
        businessName="WorkCentral"
        businessType="Virtual Office Services"
        description="Professional virtual office services in Port Harcourt, Nigeria's oil capital"
        website={SITE_URL}
        services={["Virtual Office", "Mail Handling", "Meeting Rooms"]}
      />
      <ReviewSchemaMarkup />
      
      <div className="min-h-screen pt-16">
        <EnhancedBreadcrumbSEO 
          items={[
            { name: 'Home', href: '/' },
            { name: 'Locations', href: '/locations' },
            { name: 'Virtual Office Port Harcourt', href: '/virtual-office-port-harcourt' }
          ]}
        />
        
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-6">Virtual Office Services in Port Harcourt</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Position your business in Nigeria's energy capital with our premium virtual office services in Port Harcourt.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Energy Sector Hub</h3>
                <p className="text-muted-foreground mb-4">
                  Tap into Nigeria's oil & gas industry with a prestigious Port Harcourt business address.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Oil & gas industry presence</li>
                  <li>✓ Rivers State registration</li>
                  <li>✓ Energy sector networking</li>
                </ul>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">South-South Gateway</h3>
                <p className="text-muted-foreground mb-4">
                  Strategic location for businesses targeting the South-South and South-East regions.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Regional business hub</li>
                  <li>✓ Strategic Niger Delta location</li>
                  <li>✓ Cross-regional accessibility</li>
                </ul>
              </div>
            </div>

            <div className="bg-primary/5 p-8 rounded-lg text-center">
              <h2 className="text-2xl font-bold mb-4">Establish Your Port Harcourt Presence</h2>
              <p className="text-muted-foreground mb-6">
                Join the energy sector with our virtual office services in Port Harcourt
              </p>
              <button className="bg-primary text-white px-8 py-3 rounded-lg font-medium hover:bg-primary/90">
                Get Started
              </button>
            </div>
          </div>
        </div>

        <InternalLinkingStrategy currentPage="virtual-office-port-harcourt" />
        
        <ServiceFAQSection 
          title="Virtual Office Port Harcourt FAQs"
          faqs={faqs}
          serviceName="virtual office in Port Harcourt"
        />
      </div>
    </>
  );
};

export default VirtualOfficePortHarcourtPage;
