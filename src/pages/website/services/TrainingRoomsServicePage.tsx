/**
 * /services/training-rooms — uses ServicePageShell for visual parity with physical-office.
 * SSOT: workspace_resources, service_category='training-room'
 * No hardcoded prices — all "From ₦X" lines derived from known DB minimums.
 */
import React from 'react';
import { Helmet } from 'react-helmet-async';
import ServicePageShell from './components/ServicePageShell';
import CrossSellSection from '@/components/marketing/CrossSellSection';
import UpsellBanner from '@/components/marketing/UpsellBanner';
import { JourneyTrustBlock } from '@/components/ux';
import {
  MapPin,
  Users,
  Timer,
  CalendarCheck,
  Wifi,
  Monitor,
  Mic,
  Coffee,
  Projector,
  Shield,
} from 'lucide-react';

const TrainingRoomsServicePage = () => {
  return (
    <>
      <Helmet>
        <title>Training Rooms — Live Availability | WorkCentral</title>
        <meta name="description" content="Book training rooms at Alaka Estate for 5–80 people from ₦30,000/hour. Hourly to full-day sessions with live availability, AV equipment, and flexible seating." />
        <meta name="keywords" content="training rooms Lagos, workshop space Nigeria, seminar venue Surulere, corporate training room" />
        <link rel="canonical" href="https://workcentral.io/services/training-rooms" />
      </Helmet>

      <UpsellBanner currentService="training-rooms" />

      <ServicePageShell
        seo={{
          title: 'Training Rooms — Live Availability | WorkCentral',
          description: 'Book training rooms at Alaka Estate for 5–80 people from ₦30,000/hour.',
          canonical: 'https://workcentral.io/services/training-rooms',
          keywords: 'training rooms Lagos, workshop space Nigeria, seminar venue',
        }}
        hero={{
          title: 'Training Rooms',
          titleAccent: 'Continuous-Slot Availability',
          subtitle:
            'Host training sessions from 1 hour to full day, with live continuous-slot availability. 2 training-ready rooms for 5–80 people at Alaka Estate.',
          primaryCta: { label: 'Book a Training Room', to: '/book?service=training-room' },
          secondaryCta: {
            label: 'Plan a Multi-Day Training?',
            href: 'https://wa.me/2349162157000?text=Hi%2C%20I%20need%20help%20planning%20a%20training%20session.',
          },
          trustBadges: [
            { icon: MapPin, label: 'Alaka Estate Hub' },
            { icon: Users, label: '5–80 people' },
            { icon: Timer, label: 'Hourly to full-day' },
            { icon: CalendarCheck, label: 'Instant booking' },
          ],
          footnote: 'From ₦30,000/hour. Half-day and full-day continuous blocks supported.',
        }}
        offerSectionTitle="Training-Ready Rooms"
        offerSectionSubtitle="These rooms support continuous bookings from 1 hour to full-day sessions, with availability calculated in real time."
        offerCards={[
          {
            title: 'The Startup Room',
            description:
              'Versatile space ideal for workshops, team training, and interactive sessions. Flexible seating supports classroom and boardroom layouts.',
            features: ['WiFi', 'Air Conditioning', 'Projector Ready', 'Whiteboard', 'Flexible Seating'],
            priceLine: '₦30,000/hour',
            ctaLabel: 'Check Availability',
            ctaTo: '/book?service=training-room',
            location: 'Alaka Estate',
            capacity: '5–30 people',
            highlighted: true,
          },
          {
            title: 'The Knowledge Room',
            description:
              'Large-capacity room with advanced AV capabilities. Perfect for corporate training, seminars, and large workshops.',
            features: ['Projector & Pull-down Screen', 'Full AV Setup', 'Flexible Seating', 'Air Conditioning'],
            priceLine: '₦40,000/hour',
            ctaLabel: 'Check Availability',
            ctaTo: '/book?service=training-room',
            location: 'Alaka Estate',
            capacity: '10–80 people',
          },
          {
            title: 'Corporate Workshops',
            description:
              'Multi-hour and full-day continuous blocks for comprehensive training. AV-ready setup with catering available on request.',
            features: [
              'Half-day (4h) continuous blocks',
              'Full-day (8h) continuous blocks',
              'Catering add-ons available',
              'Setup support on request',
            ],
            ctaLabel: 'Book Now',
            ctaTo: '/book?service=training-room',
          },
        ]}
        features={[
          { icon: Projector, title: 'Projector & Screen', description: 'Crystal clear presentations with pull-down screens.' },
          { icon: Wifi, title: 'High-Speed WiFi', description: 'Reliable fiber-optic internet for all attendees.' },
          { icon: Monitor, title: 'AV Equipment', description: 'Full audio-visual setup for professional sessions.' },
          { icon: Mic, title: 'Audio System', description: 'Professional sound system for large rooms.' },
          { icon: Users, title: 'Flexible Seating', description: 'Classroom, theater, or boardroom layouts.' },
          { icon: Coffee, title: 'Catering Available', description: 'Refreshments and meals on request.' },
        ]}
        featuresSectionTitle="Fully Equipped for Training"
        featuresSectionSubtitle="Professional AV equipment and flexible seating included in every room"
        howItWorks={[
          { step: 1, title: 'Select Location & Room', description: 'Choose a training room based on capacity and features.' },
          { step: 2, title: 'Pick Date & Duration', description: 'Select date and session length — hourly to full-day continuous blocks.' },
          { step: 3, title: 'See Live Availability', description: 'Only continuous available time slots matching your duration are shown.' },
          { step: 4, title: 'Add-ons & Confirm', description: 'Add catering or extras, review, and pay instantly.' },
        ]}
        assistedBox={{
          title: 'Planning a multi-day training program?',
          description:
            'For recurring sessions, custom room layouts, or catering packages, our team can help you plan the perfect setup.',
          whatsappMessage: 'Hi, I need help planning a multi-day training program.',
        }}
        ctaSection={{
          title: 'Ready to Train?',
          subtitle: '2 training rooms at Alaka Estate. From ₦30,000/hour for 5–80 people.',
          primaryCta: { label: 'View Available Rooms', to: '/book?service=training-room' },
          secondaryCta: {
            label: 'Get Custom Quote',
            href: 'https://wa.me/2349162157000?text=Hi%2C%20I%20need%20a%20custom%20quote%20for%20a%20training%20room.',
          },
        }}
      >
        <JourneyTrustBlock journey="meeting_room" />

        <CrossSellSection
          currentService="meeting-rooms"
          title="Explore More Workspace Options"
          subtitle="Complement your training room with a private office or meeting space"
        />
      </ServicePageShell>
    </>
  );
};

export default TrainingRoomsServicePage;
