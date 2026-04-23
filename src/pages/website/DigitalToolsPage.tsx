
import React from 'react';
import HeroSection from './components/digital-tools/HeroSection';
import ToolsGrid from './components/digital-tools/ToolsGrid';
import IntegrationSection from './components/digital-tools/IntegrationSection';
import CTASection from './sections/CTASection';
import ToolsBenefits from './components/digital-tools/ToolsBenefits';
import CrossSellSection from '@/components/marketing/CrossSellSection';
import UpsellBanner from '@/components/marketing/UpsellBanner';

const DigitalToolsPage: React.FC = () => {
  return (
    <>
      <UpsellBanner currentService="digital-tools" />
      <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <HeroSection />

      {/* Digital Tools Grid */}
      <ToolsGrid />
      
      {/* Tools Benefits Section */}
      <div className="container mx-auto px-4 -mt-8 mb-16">
        <ToolsBenefits />
      </div>

      {/* Integration Section */}
      <IntegrationSection />

      {/* Cross-sell Section */}
      <CrossSellSection 
        currentService="digital-tools"
        title="Complete Your Digital Business Setup"
        subtitle="Combine your digital tools with professional workspace and virtual office solutions for maximum efficiency"
      />

      {/* CTA Section */}
      <CTASection />
    </div>
    </>
  );
};

export default DigitalToolsPage;
