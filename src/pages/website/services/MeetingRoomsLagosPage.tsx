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

const MeetingRoomsLagosPage = () => {
  const location = useLocation();

  const faqs = [
    {
      question: "What types of meeting rooms are available in Lagos?",
      answer: "We offer various meeting room configurations including boardrooms for 6-12 people, conference rooms for 15-30 people, and large presentation halls for up to 100 attendees across our Lagos locations."
    },
    {
      question: "What technology is included in Lagos meeting rooms?",
      answer: "All rooms include high-speed WiFi, projection systems, video conferencing equipment, whiteboards, flip charts, and professional audio systems for presentations and virtual meetings."
    },
    {
      question: "Can I book meeting rooms in Lagos on short notice?",
      answer: "Yes, we offer same-day booking subject to availability. You can book online, by phone, or through our mobile app for immediate confirmation."
    },
    {
      question: "Are catering services available for Lagos meetings?",
      answer: "We provide comprehensive catering services including coffee breaks, lunch packages, and refreshments. Our catering partners offer both local and international cuisine options."
    },
    {
      question: "What are the parking facilities like at Lagos locations?",
      answer: "All our Lagos meeting room locations offer secure parking facilities for attendees, with reserved spaces available for event organizers and VIP guests."
    }
  ];

  const businessLocation = {
    name: "WorkCentral Meeting Rooms Lagos",
    address: "5 Alhaji Tokan Street, Alaka Estate, Surulere",
    city: "Lagos",
    state: "Lagos State",
    country: "Nigeria",
    phone: "+234 7043303377",
    email: "bookings@workcentral.ng",
    website: `${SITE_URL}/meeting-rooms-lagos`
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
        title="Meeting Rooms Lagos | Conference Facilities Surulere | WorkCentral"
        description="Book premium meeting rooms and conference facilities in Lagos. Fully equipped spaces with AV technology, catering services, and professional support for successful business meetings."
        keywords={[
          "meeting rooms lagos",
          "conference rooms lagos",
          "boardroom rental lagos",
          "meeting facilities surulere",
          "business meeting venues lagos",
          "conference facilities nigeria",
          "presentation halls lagos"
        ]}
        canonicalUrl={`${SITE_URL}/meeting-rooms-lagos`}
      />

      <LocalCitationBuilder business={businessLocation} />
      <LocalSEOSchema 
        locations={locations}
        businessName="WorkCentral"
        businessType="Meeting Room Services"
        description="Professional meeting rooms and conference facilities in Lagos"
        website={SITE_URL}
        services={["Meeting Rooms", "Conference Facilities", "Boardroom Rental"]}
      />
      <ReviewSchemaMarkup />
      
      <div className="min-h-screen pt-16">
        <EnhancedBreadcrumbSEO 
          items={[
            { name: 'Home', href: '/' },
            { name: 'Services', href: '/services' },
            { name: 'Meeting Rooms Lagos', href: '/meeting-rooms-lagos' }
          ]}
        />
        
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-6">Professional Meeting Rooms in Lagos</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Book premium meeting rooms by the hour for SMEs, startups, and corporate teams. Professional spaces available immediately.
            </p>
            
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Boardrooms</h3>
                <p className="text-muted-foreground mb-4">
                  Executive boardrooms for 6-12 people with premium furnishing and privacy.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Executive seating</li>
                  <li>✓ Video conferencing</li>
                  <li>✓ Presentation display</li>
                </ul>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Conference Rooms</h3>
                <p className="text-muted-foreground mb-4">
                  Mid-size conference rooms for 15-30 attendees with full AV equipment.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Flexible seating</li>
                  <li>✓ Professional lighting</li>
                  <li>✓ High-speed WiFi</li>
                </ul>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Event Halls</h3>
                <p className="text-muted-foreground mb-4">
                  Large presentation halls for seminars, workshops, and corporate events.
                </p>
                <ul className="space-y-2 text-sm">
                  <li>✓ Theater-style seating</li>
                  <li>✓ Stage & podium</li>
                  <li>✓ Sound system</li>
                </ul>
              </div>
            </div>

            <div className="bg-primary/5 p-8 rounded-lg text-center">
              <h2 className="text-2xl font-bold mb-4">Book Your Meeting Room Now</h2>
              <p className="text-muted-foreground mb-6">
                Professional meeting spaces available hourly for immediate booking
              </p>
              <button className="bg-primary text-white px-8 py-3 rounded-lg font-medium hover:bg-primary/90">
                Book Now - Available Today
              </button>
            </div>
          </div>
        </div>

        <InternalLinkingStrategy currentPage="meeting-rooms-lagos" />
        
        <ServiceFAQSection 
          title="Meeting Rooms Lagos FAQs"
          faqs={faqs}
          serviceName="meeting rooms in Lagos"
        />
      </div>
    </>
  );
};

export default MeetingRoomsLagosPage;
