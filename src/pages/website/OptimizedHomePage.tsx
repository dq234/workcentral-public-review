
import React from 'react';
import { useLocation } from 'react-router-dom';
import { Helmet } from "react-helmet-async";
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { InternalLinkingEnhancer } from '@/components/seo/InternalLinkingEnhancer';
import HeroSection from "./sections/HeroSection";
import VisualProofSection from "./sections/VisualProofSection";
import ServicesSection from "./sections/ServicesSection";
import PricingCalculator from "@/components/services/PricingCalculator";
import StatsSection from "./sections/StatsSection";
import FeaturesSection from "./sections/FeaturesSection";
import CTASection from "./sections/CTASection";
import { SITE_URL, ORGANIZATION_INFO } from '@/config/urls';

const OptimizedHomePage = () => {
  const location = useLocation();
  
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
          "business registration nigeria",
          "company registration lagos",
          "virtual office lagos",
          "virtual office nigeria", 
          "meeting rooms lagos",
          "coworking space lagos",
          "office space lagos",
          "cac registration online",
          "cac registration nigeria",
          "company formation nigeria",
          "business setup nigeria",
          "register company nigeria"
        ]}
        canonicalUrl={`${SITE_URL}/`}
        structuredData={structuredData}
      />

      <Helmet>
        <title>Business Registration Nigeria | Virtual Office Lagos | WorkCentral #1</title>
        <meta name="description" content="Register your company in Nigeria within 24 hours. Get virtual offices in Lagos, Abuja. Premium meeting rooms, coworking spaces. Nigeria's #1 business setup platform - 10,000+ companies trust WorkCentral." />
        
        <meta name="geo.region" content="NG-LA" />
        <meta name="geo.placename" content="Lagos, Nigeria" />
        <meta name="geo.position" content="6.5244;3.3792" />
        <meta name="ICBM" content="6.5244, 3.3792" />
        
        <meta name="business.name" content="WorkCentral" />
        <meta name="business.type" content="Business Services" />
        <meta name="business.area" content="Lagos, Abuja, Nigeria, West Africa" />
      </Helmet>

      <HeroSection />
      <VisualProofSection />
      <ServicesSection />
      <PricingCalculator />
      <StatsSection />
      <FeaturesSection />
      <CTASection />
      
      <InternalLinkingEnhancer currentPath={location.pathname} />
    </>
  );
};

export default OptimizedHomePage;
