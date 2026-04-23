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

const CoworkingSpaceLagosPage = () => {
  const location = useLocation();

  const faqs = [
    {
      question: "What is included in Lagos coworking space membership?",
      answer: "Our Lagos coworking membership includes high-speed WiFi, unlimited coffee/tea, printing services, meeting room access, networking events, and 24/7 building access with security."
    },
    {
      question: "Can I get a dedicated desk in Lagos coworking spaces?",
      answer: "Yes, we offer both hot desks (shared spaces) and dedicated desks that are exclusively yours. Dedicated desks come with personal storage and can be customized to your needs."
    },
    {
      question: "What types of businesses use your Lagos coworking spaces?",
      answer: "Our community includes freelancers, startups, remote workers, consultants, tech companies, creative agencies, and small to medium businesses across various industries."
    },
    {
      question: "Are there networking opportunities at Lagos locations?",
      answer: "We host regular networking events, workshops, lunch & learns, and social mixers. Our community is very collaborative with plenty of opportunities to connect and grow your network."
    },
    {
      question: "What are the membership options for Lagos coworking?",
      answer: "We offer flexible memberships including day passes, part-time (10 days/month), full-time unlimited access, and dedicated desk options. All plans include basic amenities and meeting room credits."
    }
  ];

  const businessLocation = {
    name: "WorkCentral Coworking Lagos",
    address: "5 Alhaji Tokan Street, Alaka Estate, Surulere",
    city: "Lagos",
    state: "Lagos State",
    country: "Nigeria",
    phone: "+234 7043303377",
    email: "bookings@workcentral.ng",
    website: `${SITE_URL}/coworking-space-lagos`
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
    },
    {
      name: "WorkCentral Ogunlana Drive Hub",
      address: {
        streetAddress: "8 Ayinde Giwa Street, Off Ogunlana Drive, Surulere",
        addressLocality: "Lagos",
        addressRegion: "Lagos State",
        addressCountry: "Nigeria"
      },
      geo: {
        latitude: 6.5050,
        longitude: 3.3600
      },
      telephone: "+234 7043303377",
      email: "bookings@workcentral.ng"
    }
  ];

  return (
    <>
      <ComprehensiveSEO
        title="Coworking Space Lagos | Shared Office Surulere | WorkCentral"
        description="Join Lagos's premier coworking community. Flexible workspace solutions, networking opportunities, and premium amenities for freelancers, startups, and remote teams."
        keywords={[
          "coworking space lagos",
          "shared office lagos",
          "flexible workspace lagos",
          "coworking surulere",
          "startup workspace lagos",
          "freelancer office lagos",
          "remote work space nigeria"
        ]}
        canonicalUrl={`${SITE_URL}/coworking-space-lagos`}
      />

      <LocalCitationBuilder business={businessLocation} />
      <LocalSEOSchema 
        locations={locations}
        businessName="WorkCentral"
        businessType="Coworking Space"
        description="Premium coworking spaces and shared offices in Lagos"
        website={SITE_URL}
        services={["Coworking Space", "Shared Office", "Hot Desk", "Dedicated Desk"]}
      />
      <ReviewSchemaMarkup />
      
      <div className="min-h-screen pt-16">
        <EnhancedBreadcrumbSEO 
          items={[
            { name: 'Home', href: '/' },
            { name: 'Services', href: '/services' },
            { name: 'Coworking Space Lagos', href: '/coworking-space-lagos' }
          ]}
        />
        
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-6">Coworking Spaces in Lagos</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Premium coworking spaces for startups, SMEs, and corporate teams. Get productive faster in Nigeria's business capital.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">For Growing Startups</h3>
                <p className="text-muted-foreground mb-4">
                  Scale your team from 1 to 50+ with flexible workspace solutions. No long-term commitments required.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Flexible seating</li>
                  <li>✓ Daily or monthly options</li>
                  <li>✓ All amenities included</li>
                </ul>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">For Corporate Teams</h3>
                <p className="text-muted-foreground mb-4">
                  Enterprise-grade facilities for your Lagos operations. Setup in days, not months.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Complete privacy</li>
                  <li>✓ Team collaboration</li>
                  <li>✓ Custom branding</li>
                </ul>
              </div>
            </div>

            <div className="bg-primary/5 p-8 rounded-lg text-center">
              <h2 className="text-2xl font-bold mb-4">Start Working Today</h2>
              <p className="text-muted-foreground mb-6">
                Book your coworking space in Lagos and get productive immediately
              </p>
              <button className="bg-primary text-white px-8 py-3 rounded-lg font-medium hover:bg-primary/90">
                Book Now - Start Today
              </button>
            </div>
          </div>
        </div>

        <InternalLinkingStrategy currentPage="coworking-space-lagos" />
        
        <ServiceFAQSection 
          title="Coworking Space Lagos FAQs"
          faqs={faqs}
          serviceName="coworking space in Lagos"
        />
      </div>
    </>
  );
};

export default CoworkingSpaceLagosPage;
