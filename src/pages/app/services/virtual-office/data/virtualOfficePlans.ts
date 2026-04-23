
import { VirtualOfficePlan } from '../types';

// Service plans matching rate card
export const virtualOfficePlans: VirtualOfficePlan[] = [
  {
    id: 'basic',
    name: 'Basic',
    description: 'Essential virtual office services for startups',
    monthlyPrice: 34999,
    quarterlyPrice: 99997,
    biannualPrice: 188994,
    yearlyPrice: 377989,
    features: [
      'Business Address Use',
      'Mail Handling (up to 25 items/month)',
      'Mail Forwarding (additional fees apply)',
      'Call Answering (business hours only)',
      'Digital Mail Notifications',
      'Basic Receptionist Services'
    ],
    recommended: false
  },
  {
    id: 'standard',
    name: 'Standard',
    description: 'Complete virtual office solution for growing businesses',
    monthlyPrice: 71710,
    quarterlyPrice: 204377,
    biannualPrice: 387434,
    yearlyPrice: 774869,
    features: [
      'Everything in Basic Plan',
      'Mail Handling (up to 50 items/month)',
      'Free Domestic Mail Forwarding',
      '24/7 Call Answering Service',
      'Dedicated Business Phone Number',
      'Call Forwarding & Voicemail',
      '4 Hours Meeting Room Access/month',
      'Company Registration Support',
      'Business Email Setup Assistance'
    ],
    recommended: true
  },
  {
    id: 'premium',
    name: 'Premium',
    description: 'Comprehensive virtual office for established businesses',
    monthlyPrice: 87199,
    quarterlyPrice: 248417,
    biannualPrice: 470875,
    yearlyPrice: 941749,
    features: [
      'Everything in Standard Plan',
      'Unlimited Mail Handling',
      'Free International Mail Forwarding',
      'Dedicated Receptionist',
      '8 Hours Meeting Room Access/month',
      'Company Formation Assistance',
      'Legal Document Filing Support',
      'Tax Registration Support',
      'Business License Guidance',
      'Priority Support (24/7)',
      'Coworking Day Passes (2/month)',
      'Advanced CRM Software Access'
    ],
    recommended: false
  }
];
