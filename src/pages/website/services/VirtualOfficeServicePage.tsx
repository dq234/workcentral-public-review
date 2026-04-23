// UX-JOURNEY: virtual_office
// Added: JourneyTrustBlock - trust, next steps, and support

import React from 'react';
import { Helmet } from "react-helmet-async";
import { useServiceCatalog } from '@/hooks/useServiceCatalog';
import { Skeleton } from '@/components/ui/skeleton';
import HeroSection from '@/components/virtual-office/sections/HeroSection';
import FeaturesSection from '@/components/virtual-office/sections/FeaturesSection';
import BenefitsSection from '@/components/virtual-office/sections/BenefitsSection';
import PricingSection from '@/components/virtual-office/sections/PricingSection';
import CTASection from '@/components/virtual-office/sections/CTASection';
import FAQSection from '@/components/virtual-office/sections/FAQSection';
import DynamicServiceCard from '@/components/services/DynamicServiceCard';
import CrossSellSection from '@/components/marketing/CrossSellSection';
import UpsellBanner from '@/components/marketing/UpsellBanner';
import { JourneyTrustBlock } from '@/components/ux';
import ServicePageJsonLd from '@/components/seo/ServicePageJsonLd';

const VirtualOfficeServicePage = () => {
  const { services, loading, error } = useServiceCatalog('virtual-office');

  if (loading) {
    return (
      <>
        <Helmet>
          <title>Virtual Office Services | WorkCentral - Loading...</title>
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

  if (error) {
    return (
      <>
        <Helmet>
          <title>Virtual Office Services | WorkCentral - Error</title>
        </Helmet>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Unable to Load Services</h1>
            <p className="text-gray-600 mb-6">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary/90"
            >
              Try Again
            </button>
          </div>
        </div>
      </>
    );
  }

  const primaryService = services.find(service => service.is_featured) || services[0];

  return (
    <>
      <Helmet>
        <title>Virtual Office Services | Workcentral - Nigeria's #1 Business Address & Support</title>
        <meta name="description" content="Get a prestigious business address in prime Lagos locations with mail handling, reception support, and call answering. Workcentral's Virtual Office - professional credibility without the overhead." />
        <meta name="keywords" content="virtual office Nigeria, business address Lagos, mail handling, call answering service, Workcentral, professional address, business presence" />
        <meta property="og:title" content="Virtual Office Services | Workcentral - Nigeria's #1 Business Address" />
        <meta property="og:description" content="Professional business address with mail handling, reception support, and call answering. Operate lean and scale rapidly with Workcentral." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://workcentral.io/services/virtual-office" />
      </Helmet>
      
      <UpsellBanner currentService="virtual-office" />
      <ServicePageJsonLd
        name="Virtual Office Services"
        description="Get a prestigious business address in prime Lagos locations with mail handling, reception support, and call answering. Professional credibility without the overhead."
        url="https://workcentral.io/services/virtual-office"
        offers={[
          { name: 'Basic Virtual Office', price: 34999, unitText: 'month', description: 'Business address, mail handling, call answering' },
          { name: 'Standard Virtual Office', price: 71710, unitText: 'month', description: 'Dedicated phone number, meeting room access, company registration support' },
          { name: 'Premium Virtual Office', price: 87199, unitText: 'month', description: 'Unlimited mail, dedicated receptionist, coworking passes, CRM access' },
        ]}
      />
      <div className="min-h-screen">
        <HeroSection />
        <FeaturesSection />
        <BenefitsSection />
        
        <PricingSection />
        
        {/* UX-JOURNEY: Trust + How it works + Support */}
        <JourneyTrustBlock journey="virtual_office" />
        
        {/* Cross-sell appears after pricing - logical position for add-ons */}
        <CrossSellSection 
          currentService="virtual-office"
          title="Enhance Your Virtual Office Experience"
          subtitle="Already subscribed or ready to grow? Add complementary services as your business expands"
        />
        
        <FAQSection />
        
        <CTASection />
      </div>
    </>
  );
};

export default VirtualOfficeServicePage;
