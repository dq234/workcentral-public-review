// UX-JOURNEY: private_office
// Added: JourneyTrustBlock - trust, next steps, and support

import React from 'react';
import { Helmet } from "react-helmet-async";
import { useOfficeSuites } from '@/hooks/useOfficeSuites';
import { Skeleton } from '@/components/ui/skeleton';
import HeroSection from '@/components/physical-office/sections/HeroSection';
import OfficeTypesSection from './physical-office/components/OfficeTypesSection';
import FeaturesSection from '@/components/physical-office/sections/FeaturesSection';
import BenefitsSection from '@/components/physical-office/sections/BenefitsSection';
import OfficePricingSection from '@/components/physical-office/sections/OfficePricingSection';
import CTASection from '@/components/physical-office/sections/CTASection';
import CrossSellSection from '@/components/marketing/CrossSellSection';
import UpsellBanner from '@/components/marketing/UpsellBanner';
import { JourneyTrustBlock } from '@/components/ux';

const PhysicalOfficeServicePage = () => {
  const { officeSuites, loading } = useOfficeSuites();

  if (loading) {
    return (
      <>
        <Helmet>
          <title>Physical Office Spaces | WorkCentral - Loading...</title>
        </Helmet>
        <div className="min-h-screen">
          <div className="container mx-auto px-4 py-8">
            <Skeleton className="h-64 w-full mb-8" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-96 w-full" />
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Physical Office Spaces | WorkCentral - Private Offices & Coworking in Lagos</title>
        <meta name="description" content="Private office suites in Lagos from ₦250,000/month. 25 suites across Alaka Estate, Ilupeju & Ogunlana. See live availability and book online." />
        <meta name="keywords" content="physical office spaces, office rental Lagos, private office, shared workspace, executive suites, coworking Lagos, WorkCentral" />
        <meta property="og:title" content="Physical Office Spaces | WorkCentral" />
        <meta property="og:description" content="Premium physical office spaces in Lagos. Private offices, shared workspaces, and executive suites with flexible leasing." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://workcentral.com/services/physical-office" />
      </Helmet>
      
      <UpsellBanner currentService="physical-office" />
      <div className="min-h-screen">
        <HeroSection />
        
        {/* Office Types Section - Real Physical Spaces */}
        <OfficeTypesSection />
        
        <FeaturesSection />
        <BenefitsSection />
        
        {/* UX-JOURNEY: Trust + How it works + Support */}
        <JourneyTrustBlock journey="private_office" />
        
        <CrossSellSection 
          currentService="physical-office"
          title="Complete Your Business Presence"
          subtitle="Complement your physical office with a virtual address or meeting room access"
        />
        
        <OfficePricingSection />
        <CTASection />
      </div>
    </>
  );
};

export default PhysicalOfficeServicePage;
