
import React from 'react';
import { Helmet } from 'react-helmet-async';
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import HeroSection from './components/services/HeroSection';
import ServicesGoalSelector from '@/components/services/ServicesGoalSelector';
import MiniPricingSection from '@/components/services/MiniPricingSection';
import HowItWorksSection from './components/services/HowItWorksSection';
import ValuePropositionSection from './components/services/ValuePropositionSection';
import ServicesSection from './components/services/ServicesSection';
import TrustSection from './components/services/TrustSection';
import SuccessStoriesSection from './components/services/SuccessStoriesSection';
import ServicesFaqSection from '@/components/services/ServicesFaqSection';
import CTASection from './components/services/CTASection';
import ServicesJsonLd from '@/components/seo/ServicesJsonLd';

const ServicesPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Business Services & Workspace Solutions | WorkCentral Nigeria</title>
        <meta 
          name="description" 
          content="Premium virtual offices, private workspaces, meeting rooms, business tools, and professional training. Everything your Nigerian business needs to thrive." 
        />
        <meta property="og:title" content="Business Services & Workspace Solutions | WorkCentral Nigeria" />
        <meta property="og:description" content="Premium virtual offices, private workspaces, meeting rooms, business tools, and professional training. Everything your Nigerian business needs to thrive." />
        <meta property="og:type" content="website" />
      </Helmet>
      <ServicesJsonLd />
      
      <WebsiteLayout>
        <div className="flex flex-col min-h-screen">
          <HeroSection />
          <ServicesGoalSelector />
          <MiniPricingSection />
          <HowItWorksSection />
          <ValuePropositionSection />
          <ServicesSection />
          <TrustSection />
          <SuccessStoriesSection />
          <ServicesFaqSection />
          <CTASection />
        </div>
      </WebsiteLayout>
    </>
  );
};

export default ServicesPage;
