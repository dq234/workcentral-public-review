
import React from 'react';
import { Helmet } from "react-helmet-async";
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import HeroSection from "./sections/HeroSection";
import ServicesSection from "./sections/ServicesSection";
import StatsSection from "./sections/StatsSection";
import FeaturesSection from "./sections/FeaturesSection";
import CTASection from "./sections/CTASection";
import { SITE_URL, ORGANIZATION_INFO } from '@/config/urls';

const LandingPage = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": ORGANIZATION_INFO.name,
    "description": "Nigeria's Premier Workspace & Business Growth Partner - Private offices, meeting rooms, virtual offices, recruitment and business management solutions across Lagos, Abuja, and West Africa",
    "url": SITE_URL,
    "logo": ORGANIZATION_INFO.logo,
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+234 2018880236",
      "contactType": "Customer Service"
    },
    "address": [
      {
        "@type": "PostalAddress",
        "streetAddress": "5 Alhaji Tokan Street, Alaka Estate, Surulere",
        "addressLocality": "Lagos",
        "addressRegion": "Lagos State",
        "postalCode": "101283",
        "addressCountry": "NG"
      },
      {
        "@type": "PostalAddress",
        "streetAddress": "8 Ayinde Giwa Street, Off Ogunlana Drive, Surulere",
        "addressLocality": "Lagos", 
        "addressRegion": "Lagos State",
        "addressCountry": "NG"
      },
      {
        "@type": "PostalAddress",
        "streetAddress": "9B Tinubu Road, Ilupeju",
        "addressLocality": "Lagos",
        "addressRegion": "Lagos State",
        "addressCountry": "NG"
      }
    ],
    "areaServed": ["Lagos", "Abuja", "Port Harcourt", "Nigeria", "West Africa"],
    "serviceArea": {
      "@type": "Country",
      "name": "Nigeria"
    },
    "services": [
      "Private Office Lagos",
      "Meeting Room Rental Lagos",
      "Training Room Booking Nigeria",
      "Virtual Office Lagos",
      "Virtual Office Nigeria", 
      "Recruitment Services Lagos",
      "Business Management Software",
      "Coworking Space Lagos"
    ],
    "sameAs": [
      "https://facebook.com/workcentral",
      "https://twitter.com/workcentral",
      "https://linkedin.com/company/workcentral"
    ]
  };

  return (
    <>
      <ComprehensiveSEO
        title="Private Office Lagos | Meeting Rooms | Virtual Office Nigeria | WorkCentral"
        description="Book premium private offices, meeting rooms & training rooms in Lagos & Abuja. Virtual office addresses, recruitment services & business solutions. Nigeria's #1 workspace provider - 10,000+ businesses trust WorkCentral."
        keywords={[
          // Primary workspace keywords
          "private office lagos",
          "private office rental lagos",
          "meeting room lagos",
          "meeting room rental lagos",
          "training room lagos",
          "training room booking nigeria",
          "virtual office lagos",
          "virtual office nigeria",
          
          // Location-specific
          "office space lagos",
          "coworking space lagos",
          "serviced office lagos",
          "furnished office lagos",
          "business address lagos",
          "professional address nigeria",
          "virtual office alaka estate",
          "virtual office ogunlana lagos",
          "meeting rooms ilupeju",
          
          // Services
          "recruitment services lagos",
          "recruitment agency nigeria",
          "hr consulting lagos",
          "corporate training lagos",
          "business consulting nigeria",
          
          // Long tail
          "book meeting room lagos",
          "rent training room nigeria",
          "cheap virtual office lagos",
          "premium office space lagos",
          "workspace solutions nigeria",
          
          // Regional expansion
          "virtual office abuja",
          "meeting rooms port harcourt",
          "office space abuja",
          
          // Business solutions
          "business management software nigeria",
          "crm software lagos",
          "workspace booking nigeria"
        ]}
        canonicalUrl={`${SITE_URL}/`}
        structuredData={structuredData}
      />

      <Helmet>
        <title>Private Office Lagos | Meeting Rooms | Virtual Office Nigeria | WorkCentral</title>
        <meta name="description" content="Book premium private offices, meeting rooms & training rooms in Lagos & Abuja. Virtual office addresses, recruitment services & business solutions. Nigeria's #1 workspace provider." />
        
        {/* Geo-targeting meta tags */}
        <meta name="geo.region" content="NG-LA" />
        <meta name="geo.placename" content="Lagos, Nigeria" />
        <meta name="geo.position" content="6.5244;3.3792" />
        <meta name="ICBM" content="6.5244, 3.3792" />
        
        {/* Local business optimization */}
        <meta name="business.name" content="WorkCentral" />
        <meta name="business.type" content="Workspace & Business Services" />
        <meta name="business.area" content="Lagos, Abuja, Nigeria, West Africa" />
      </Helmet>

      <HeroSection />
      <ServicesSection />
      <StatsSection />
      <FeaturesSection />
      <CTASection />
    </>
  );
};

export default LandingPage;
