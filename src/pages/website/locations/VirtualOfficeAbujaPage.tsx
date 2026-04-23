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

const VirtualOfficeAbujaPage = () => {
  const location = useLocation();

  const faqs = [
    {
      question: "What makes Abuja virtual offices ideal for businesses?",
      answer: "Abuja, as Nigeria's capital, offers prestigious addresses that enhance your business credibility. Our virtual office services provide FCT addresses perfect for government contractors and federal business registration."
    },
    {
      question: "Can I register my company using an Abuja virtual office address?",
      answer: "Yes, our Abuja virtual office addresses are fully compliant for CAC company registration and meet all regulatory requirements for business licensing in the Federal Capital Territory."
    },
    {
      question: "What areas in Abuja do you cover for virtual offices?",
      answer: "We provide virtual office services in premium Abuja locations including Wuse, Garki, Asokoro, and Maitama districts, offering prestigious addresses for your business."
    },
    {
      question: "How does mail handling work for Abuja virtual offices?",
      answer: "We provide comprehensive mail management including receiving, sorting, scanning, and forwarding services. You can access your mail digitally or arrange for physical forwarding anywhere in Nigeria."
    },
    {
      question: "Are meeting rooms available with Abuja virtual office packages?",
      answer: "Yes, virtual office clients get access to professional meeting rooms and conference facilities in our Abuja locations on an hourly or daily basis."
    }
  ];

  const businessLocation = {
    name: "WorkCentral Virtual Office (Servicing Abuja)",
    address: "5 Alhaji Tokan Street, Alaka Estate, Surulere",
    city: "Lagos",
    state: "Lagos State",
    country: "Nigeria",
    phone: "+234 7043303377",
    email: "bookings@workcentral.ng",
    website: `${SITE_URL}/virtual-office-abuja`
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
        title="Virtual Office Abuja | Professional Business Address FCT | WorkCentral"
        description="Get a prestigious virtual office address in Abuja FCT. Professional mail handling, meeting rooms, and business registration support in Nigeria's capital city."
        keywords={[
          "virtual office abuja",
          "business address abuja",
          "virtual office fct",
          "abuja virtual office services",
          "professional address abuja",
          "mail handling abuja",
          "virtual office nigeria capital"
        ]}
        canonicalUrl={`${SITE_URL}/virtual-office-abuja`}
      />

      <LocalCitationBuilder business={businessLocation} />
      <LocalSEOSchema 
        locations={locations}
        businessName="WorkCentral"
        businessType="Virtual Office Services"
        description="Professional virtual office services in Abuja, Nigeria's capital"
        website={SITE_URL}
        services={["Virtual Office", "Mail Handling", "Meeting Rooms"]}
      />
      <ReviewSchemaMarkup />
      
      <div className="min-h-screen pt-16">
        <EnhancedBreadcrumbSEO 
          items={[
            { name: 'Home', href: '/' },
            { name: 'Locations', href: '/locations' },
            { name: 'Virtual Office Abuja', href: '/virtual-office-abuja' }
          ]}
        />
        
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-6">Virtual Office Services in Abuja</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Establish your business presence in Nigeria's capital with our premium virtual office services in Abuja FCT.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">FCT Business Address</h3>
                <p className="text-muted-foreground mb-4">
                  Get a prestigious Federal Capital Territory address perfect for government contracts and federal business operations.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Premium Abuja locations</li>
                  <li>✓ CAC registration compliant</li>
                  <li>✓ Government contractor suitable</li>
                </ul>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Professional Services</h3>
                <p className="text-muted-foreground mb-4">
                  Complete virtual office package with mail management and meeting facilities in Abuja.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Mail receiving & forwarding</li>
                  <li>✓ Meeting room access</li>
                  <li>✓ Professional phone services</li>
                </ul>
              </div>
            </div>

            <div className="bg-primary/5 p-8 rounded-lg text-center">
              <h2 className="text-2xl font-bold mb-4">Start Your Abuja Virtual Office Today</h2>
              <p className="text-muted-foreground mb-6">
                Join hundreds of businesses using our virtual office services in Nigeria's capital
              </p>
              <button className="bg-primary text-white px-8 py-3 rounded-lg font-medium hover:bg-primary/90">
                Get Started
              </button>
            </div>
          </div>
        </div>

        <InternalLinkingStrategy currentPage="virtual-office-abuja" />
        
        <ServiceFAQSection 
          title="Virtual Office Abuja FAQs"
          faqs={faqs}
          serviceName="virtual office in Abuja"
        />
      </div>
    </>
  );
};

export default VirtualOfficeAbujaPage;
