import React from 'react';
import { Helmet } from "react-helmet-async";
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import EnhancedHeroSection from "./sections/EnhancedHeroSection";
import ServicesSection from "./sections/ServicesSection";
import StatsSection from "./sections/StatsSection";
import FeaturesSection from "./sections/FeaturesSection";
import CTASection from "./sections/CTASection";
import { LMSDirectAccess } from '@/components/marketing/LMSDirectAccess';
import { SITE_URL, ORGANIZATION_INFO } from '@/config/urls';

const BeautifulLandingPage = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": ORGANIZATION_INFO.name,
    "description": "Nigeria's #1 Complete Business Setup Solution - Company registration, virtual offices, meeting rooms, and digital tools across Lagos, Abuja, and West Africa",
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
      "Business Registration Nigeria",
      "Virtual Office Lagos", 
      "Meeting Room Rental Lagos",
      "Coworking Space Lagos",
      "CAC Registration",
      "Company Formation Nigeria"
    ],
    "sameAs": [
      "https://facebook.com/workcentral",
      "https://twitter.com/workcentral",
      "https://linkedin.com/company/workcentral",
      "https://techpoint.africa/brandpress/workcentral-nigeria-receives-workspace-solutions-company-of-the-year-2026-recognition-in-west-africa/"
    ],
    "award": "Workspace Solutions Company of the Year 2026 — West Africa"
  };

  return (
    <>
      <ComprehensiveSEO
        title="Business Registration Nigeria | Virtual Office Lagos | WorkCentral #1"
        description="Register your company in Nigeria within 24 hours. Get virtual offices in Lagos, Abuja. Premium meeting rooms, coworking spaces. Nigeria's #1 business setup platform - 10,000+ companies trust WorkCentral."
        keywords={[
          // Primary location + service combinations
          "business registration nigeria",
          "company registration lagos",
          "virtual office lagos",
          "virtual office nigeria", 
          "meeting rooms lagos",
          "coworking space lagos",
          "office space lagos",
          
          // CAC and government registration
          "cac registration online",
          "cac registration nigeria",
          "company formation nigeria",
          "business setup nigeria",
          "register company nigeria",
          
          // Location-specific
          "virtual office alaka estate",
          "virtual office ogunlana lagos",
          "meeting rooms ilupeju",
          "business address lagos",
          "professional address nigeria",
          
          // Service-specific long tail
          "24 hour company registration nigeria",
          "fastest business registration nigeria",
          "cheap virtual office lagos",
          "furnished office space lagos",
          "serviced office lagos",
          
          // Regional expansion
          "business registration west africa",
          "virtual office abuja",
          "meeting rooms port harcourt",
          "workspace solutions nigeria",
          
          // Industry specific
          "startup registration nigeria",
          "sme registration nigeria",
          "tech company registration lagos",
          "business incorporation nigeria",
          
          // Competitive
          "best virtual office lagos",
          "top business registration nigeria",
          "number 1 workspace lagos",
          "leading coworking space nigeria"
        ]}
        canonicalUrl={`${SITE_URL}/`}
        structuredData={structuredData}
      />

      <Helmet>
        <title>Business Registration Nigeria | Virtual Office Lagos | WorkCentral #1</title>
        <meta name="description" content="Register your company in Nigeria within 24 hours. Get virtual offices in Lagos, Abuja. Premium meeting rooms, coworking spaces. Nigeria's #1 business setup platform - 10,000+ companies trust WorkCentral." />
        
        {/* Geo-targeting meta tags */}
        <meta name="geo.region" content="NG-LA" />
        <meta name="geo.placename" content="Lagos, Nigeria" />
        <meta name="geo.position" content="6.5244;3.3792" />
        <meta name="ICBM" content="6.5244, 3.3792" />
        
        {/* Local business optimization */}
        <meta name="business.name" content="WorkCentral" />
        <meta name="business.type" content="Business Services" />
        <meta name="business.area" content="Lagos, Abuja, Nigeria, West Africa" />
      </Helmet>

      <EnhancedHeroSection />
      
      {/* LMS Access Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">WorkCentral Learning Solutions</h2>
            <p className="text-muted-foreground text-lg">
              Access our professional development platform alongside your business services
            </p>
          </div>
          <LMSDirectAccess />
        </div>
      </section>
      
      <ServicesSection />
      <StatsSection />
      <FeaturesSection />
      <CTASection />
    </>
  );
};

export default BeautifulLandingPage;