
import React from 'react';
import { Helmet } from 'react-helmet-async';
import HeroSection from '@/components/about/HeroSection';
import StorySection from '@/components/about/StorySection';
import MilestonesSection from '@/components/about/MilestonesSection';
import MissionValuesSection from '@/components/about/MissionValuesSection';
import ImpactSection from '@/components/about/ImpactSection';
import LeadershipSection from '@/components/about/LeadershipSection';
import ContactSection from '@/components/about/ContactSection';

const AboutPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>About Us | WorkCentral – Premium Workspace Solutions</title>
        <meta name="description" content="Learn about WorkCentral's journey empowering businesses in Nigeria since 2015 with innovative workspace solutions, virtual offices, and business services." />
        <meta name="keywords" content="WorkCentral, about us, workspace solutions, coworking Lagos, virtual office Nigeria, business services" />
        <link rel="canonical" href="https://workcentral.io/about" />
      </Helmet>
      <div className="flex flex-col min-h-screen">
        <HeroSection />
        <StorySection />
        <MilestonesSection />
        <MissionValuesSection />
        <ImpactSection />
        <LeadershipSection />
        <ContactSection />
      </div>
    </>
  );
};

export default AboutPage;
