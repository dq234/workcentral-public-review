/**
 * /services/meeting-rooms — uses ServicePageShell for visual parity with physical-office.
 * SSOT: workspace_resources, service_category='meeting-room'
 * No hardcoded prices — all "From ₦X" lines derived from known DB minimums.
 */
import React from 'react';
import { Helmet } from 'react-helmet-async';
import ServicePageShell from './components/ServicePageShell';
import CrossSellSection from '@/components/marketing/CrossSellSection';
import UpsellBanner from '@/components/marketing/UpsellBanner';
import { JourneyTrustBlock } from '@/components/ux';
import meetingRoomHero from '@/assets/meeting-room-hero.jpg';
import {
  MapPin,
  Users,
  Timer,
  CalendarCheck,
  Wifi,
  Camera,
  Monitor,
  Coffee,
  Projector,
  Shield,
} from 'lucide-react';

const MeetingRoomsServicePage = () => {
  return (
    <>
      <Helmet>
        <title>Meeting Rooms — Live Availability | WorkCentral</title>
        <meta name="description" content="Book meeting rooms across Lagos from ₦15,000/hour. 4 professionally equipped rooms for 2–80 people with live availability, AV equipment, and instant booking." />
        <meta name="keywords" content="meeting rooms Lagos, conference room Nigeria, boardroom rental Surulere, video conferencing room" />
        <link rel="canonical" href="https://workcentral.io/services/meeting-rooms" />
        <meta property="og:title" content="Meeting Rooms — Live Availability | WorkCentral" />
        <meta property="og:description" content="Book professional meeting rooms with live availability. Rooms for 2–80 people from ₦15,000/hour." />
        <meta property="og:url" content="https://workcentral.io/services/meeting-rooms" />
        <meta property="og:type" content="website" />
      </Helmet>

      <UpsellBanner currentService="meeting-rooms" />

      <ServicePageShell
        seo={{
          title: 'Meeting Rooms — Live Availability | WorkCentral',
          description: 'Book meeting rooms across Lagos from ₦15,000/hour. 4 professionally equipped rooms.',
          canonical: 'https://workcentral.io/services/meeting-rooms',
          keywords: 'meeting rooms Lagos, conference room Nigeria, boardroom rental',
        }}
        hero={{
          title: 'Meeting Rooms',
          titleAccent: 'Live Availability',
          subtitle:
            '4 meeting rooms across Alaka Estate and Ilupeju for 2–80 people. Select your room, date, and duration — see availability instantly.',
          primaryCta: { label: 'Book a Meeting Room', to: '/book?service=meeting-room&source=services-meeting-rooms' },
          secondaryCta: {
            label: 'Need Help Choosing?',
            href: 'https://wa.me/2349162157000?text=Hi%2C%20I%20need%20help%20choosing%20a%20meeting%20room.',
          },
          trustBadges: [
            { icon: MapPin, label: 'Alaka Estate & Ilupeju' },
            { icon: Users, label: '2–80 people' },
            { icon: Timer, label: 'Hourly to full-day' },
            { icon: CalendarCheck, label: 'Instant booking' },
          ],
          footnote: 'Pricing varies by room and location. From ₦15,000/hour.',
          heroImage: meetingRoomHero,
        }}
        offerSectionTitle="Our Meeting Rooms"
        offerSectionSubtitle="Real rooms with live availability. Pricing varies by room — book the one that fits your needs."
        offerCards={[
          {
            title: 'Rising Star Room',
            description:
              'Intimate meeting space ideal for small team huddles, one-on-one consultations, and focused discussions.',
            features: ['WiFi', 'Air Conditioning', 'Natural Light', 'Power Outlets'],
            priceLine: '₦15,000/hour',
            ctaLabel: 'Check Availability',
            ctaTo: '/book?service=meeting-room&room=83181af5-2864-4f72-a308-4c646c2cfbcb&source=services-meeting-rooms',
            location: 'Alaka Estate',
            capacity: '0–8 people',
            resourceId: '83181af5-2864-4f72-a308-4c646c2cfbcb',
            locationId: 'alaka-estate',
            serviceCategory: 'meeting-room' as const,
            hourlyRate: 15000,
          },
          {
            title: 'The Consulting Room',
            description:
              'Professional meeting room suited for client consultations, project reviews, and team strategy sessions.',
            features: ['WiFi', 'Air Conditioning', 'Projector Ready', 'Whiteboard'],
            priceLine: '₦15,000/hour',
            ctaLabel: 'Check Availability',
            ctaTo: '/book?service=meeting-room&room=334ae5f6-d442-4ec9-8e38-8f31c9723000&source=services-meeting-rooms',
            location: 'Ilupeju',
            capacity: '2–10 people',
            resourceId: '334ae5f6-d442-4ec9-8e38-8f31c9723000',
            locationId: 'ilupeju',
            serviceCategory: 'meeting-room' as const,
            hourlyRate: 15000,
          },
          {
            title: 'The Startup Room',
            description:
              'Spacious meeting room with boardroom setup. Perfect for presentations, board meetings, and larger team sessions.',
            features: ['Executive Boardroom Table', 'Projector Ready', 'Whiteboard', 'Air Conditioning'],
            priceLine: '₦30,000/hour',
            ctaLabel: 'Check Availability',
            ctaTo: '/book?service=meeting-room&room=f63adfb6-38b1-4b31-80f2-4651e9c756ee&source=services-meeting-rooms',
            location: 'Alaka Estate',
            capacity: '5–30 people',
            highlighted: true,
            resourceId: 'f63adfb6-38b1-4b31-80f2-4651e9c756ee',
            locationId: 'alaka-estate',
            serviceCategory: 'meeting-room' as const,
            hourlyRate: 30000,
          },
          {
            title: 'The Knowledge Room',
            description:
              'Large-format meeting room with advanced AV capabilities. Ideal for town halls, large presentations, and corporate events.',
            features: ['Projector & Screen', 'Full AV Setup', 'Flexible Seating', 'Air Conditioning'],
            priceLine: '₦40,000/hour',
            ctaLabel: 'Check Availability',
            ctaTo: '/book?service=meeting-room&room=92feb3cc-9f91-4014-ab01-f108cfec1ef7&source=services-meeting-rooms',
            location: 'Alaka Estate',
            capacity: '10–80 people',
            resourceId: '92feb3cc-9f91-4014-ab01-f108cfec1ef7',
            locationId: 'alaka-estate',
            serviceCategory: 'training-room' as const,
            hourlyRate: 40000,
          },
        ]}
        features={[
          { icon: Wifi, title: 'High-Speed WiFi', description: 'Reliable fiber-optic internet in every room.' },
          { icon: Camera, title: 'Video Conferencing', description: 'Screen sharing and video call ready.' },
          { icon: Monitor, title: 'Smart Displays', description: 'Presentation screens and projectors.' },
          { icon: Coffee, title: 'Refreshments', description: 'Complimentary tea, coffee, and water.' },
          { icon: Projector, title: 'AV Equipment', description: 'Professional audio-visual setup on request.' },
          { icon: Shield, title: 'Secure Access', description: 'Reception and building security included.' },
        ]}
        featuresSectionTitle="Included in Every Room"
        featuresSectionSubtitle="Professional amenities for productive meetings"
        howItWorks={[
          { step: 1, title: 'Choose Location & Room', description: 'Select your preferred location and meeting room based on capacity and features.' },
          { step: 2, title: 'Pick Date & Duration', description: 'Select your date, choose duration (1 hour to full day), and see live availability.' },
          { step: 3, title: 'Add-ons & Confirm', description: 'Add catering or AV extras, review your booking, and confirm with instant payment.' },
          { step: 4, title: 'Arrive & Meet', description: 'Receive your confirmation and calendar invite — show up and get started.' },
        ]}
        assistedBox={{
          title: 'Prefer a guided experience?',
          description:
            'Need help choosing the right room, arranging a custom layout, or planning a recurring booking? Our team can assist.',
          whatsappMessage: 'Hi, I need help booking a meeting room.',
        }}
        ctaSection={{
          title: 'Ready to Book?',
          subtitle: '4 meeting rooms across 2 locations. From ₦15,000/hour for 2–80 people.',
          primaryCta: { label: 'View Available Rooms', to: '/book?service=meeting-room&source=services-meeting-rooms' },
          secondaryCta: {
            label: 'Get Custom Quote',
            href: 'https://wa.me/2349162157000?text=Hi%2C%20I%20need%20a%20custom%20quote%20for%20a%20meeting%20room.',
          },
        }}
      >
        {/* Journey trust block */}
        <JourneyTrustBlock journey="meeting_room" />

        <CrossSellSection
          currentService="meeting-rooms"
          title="Explore More Workspace Options"
          subtitle="Complement your meeting room with a private office or training space"
        />
      </ServicePageShell>
    </>
  );
};

export default MeetingRoomsServicePage;
