// UX-JOURNEY: meeting_room
// Added: JourneyTrustBlock - trust, next steps, and support

import React from 'react';
import { Helmet } from "react-helmet-async";
import HeroSection from '@/components/services/meeting-rooms/HeroSection';
import FeaturesGrid from '@/components/services/meeting-rooms/FeaturesGrid';
import RoomTypes from '@/components/services/meeting-rooms/RoomTypes';
import CTASection from '@/components/services/meeting-rooms/CTASection';
import CrossSellSection from '@/components/marketing/CrossSellSection';
import UpsellBanner from '@/components/marketing/UpsellBanner';
import { JourneyTrustBlock } from '@/components/ux';
import ServicePageJsonLd from '@/components/seo/ServicePageJsonLd';

const MeetingTrainingRoomsPage = () => {
  return (
    <>
      <UpsellBanner currentService="meeting-rooms" />
      <ServicePageJsonLd
        name="Meeting & Training Rooms"
        description="Book premium meeting rooms and training facilities at WorkCentral. Fully equipped spaces with modern amenities for successful business meetings and training sessions."
        url="https://workcentral.io/services/meeting-training-rooms"
        offers={[
          { name: 'The Raising Star Room', price: 15000, unitText: 'hour', description: 'Up to 8 people, ideal for small team meetings' },
          { name: 'The Start Up Room', price: 30000, unitText: 'hour', description: 'Up to 30 people, executive boardroom for presentations' },
          { name: 'The Knowledge Room', price: 40000, unitText: 'hour', description: 'Up to 80 people, full AV for seminars and events' },
        ]}
      />
      <div className="min-h-screen">
      <Helmet>
        <title>Meeting & Training Rooms | WorkCentral - Professional Meeting Spaces</title>
        <meta 
          name="description" 
          content="Book premium meeting rooms and training facilities at WorkCentral. Fully equipped spaces with modern amenities for successful business meetings and training sessions." 
        />
        <meta 
          name="keywords" 
          content="meeting rooms, training rooms, conference facilities, business meetings, corporate training, presentation rooms, Lagos meeting space" 
        />
      </Helmet>

      <HeroSection />
      <FeaturesGrid />
      <RoomTypes />
      
      {/* UX-JOURNEY: Trust + How it works + Support */}
      <JourneyTrustBlock journey="meeting_room" />
      
      <CrossSellSection 
        currentService="meeting-rooms"
        title="Complete Your Business Solution"
        subtitle="Enhance your meeting experience with permanent office space, virtual addresses, and professional support"
      />
      
      <CTASection />
    </div>
    </>
  );
};

export default MeetingTrainingRoomsPage;
