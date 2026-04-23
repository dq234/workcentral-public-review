
import { VirtualOfficePlan, VirtualOfficeAddOn } from "./types";

// Pricing from rate card (in Naira)
// Basic: ₦34,999/month | ₦99,997/quarterly (5% off) | ₦188,994.60/bi-annual (10% off) | ₦356,990/yearly (15% off)
// Standard: ₦71,710/month | ₦204,376.50/quarterly (5% off) | ₦387,434.40/bi-annual (10% off) | ₦731,442/yearly (15% off)
// Premium: ₦87,199/month | ₦248,417.15/quarterly (5% off) | ₦470,874.60/bi-annual (10% off) | ₦889,430/yearly (15% off)
export const virtualOfficePlans: VirtualOfficePlan[] = [
  {
    id: "basic",
    name: "Basic",
    description: "Essential virtual office services for startups and freelancers",
    monthlyPrice: 34999,
    quarterlyPrice: 99997, // 34999 * 3 * 0.95
    biannualPrice: 188994, // 34999 * 6 * 0.90
    yearlyPrice: 356990, // 34999 * 12 * 0.85 (15% off)
    features: [
      "Business Address Use",
      "Mail Handling (up to 25 items/month)",
      "Mail Forwarding (additional fees apply)",
      "Call Answering (business hours only)",
      "Digital Mail Notifications",
      "Basic Receptionist Services"
    ],
    recommended: false
  },
  {
    id: "standard",
    name: "Standard",
    description: "Complete virtual office solution for growing businesses",
    monthlyPrice: 71710,
    quarterlyPrice: 204377, // 71710 * 3 * 0.95
    biannualPrice: 387434, // 71710 * 6 * 0.90
    yearlyPrice: 731442, // 71710 * 12 * 0.85 (15% off)
    features: [
      "Everything in Basic Plan",
      "Mail Handling (up to 50 items/month)",
      "Free Domestic Mail Forwarding",
      "24/7 Call Answering Service",
      "Dedicated Business Phone Number",
      "Call Forwarding & Voicemail",
      "4 Hours Meeting Room Access/month",
      "Company Registration Support",
      "Business Email Setup Assistance"
    ],
    recommended: true,
    popular: true
  },
  {
    id: "premium",
    name: "Premium",
    description: "Comprehensive virtual office for established enterprises",
    monthlyPrice: 87199,
    quarterlyPrice: 248417, // 87199 * 3 * 0.95
    biannualPrice: 470875, // 87199 * 6 * 0.90
    yearlyPrice: 889430, // 87199 * 12 * 0.85 (15% off)
    features: [
      "Everything in Standard Plan",
      "Unlimited Mail Handling",
      "Free International Mail Forwarding",
      "Dedicated Receptionist",
      "8 Hours Meeting Room Access/month",
      "Company Formation Assistance",
      "Legal Document Filing Support",
      "Tax Registration Support",
      "Business License Guidance",
      "Priority Support (24/7)",
      "Coworking Day Passes (2/month)",
      "Advanced CRM Software Access"
    ],
    recommended: false
  }
];

export const virtualOfficeAddOns: VirtualOfficeAddOn[] = [
  {
    id: "extra-meeting-hours",
    name: "Extra Meeting Room Hours (5hrs/month)",
    price: 15000,
    description: "Additional meeting room access for client meetings and presentations.",
    category: "meeting"
  },
  {
    id: "dedicated-phone-line",
    name: "Dedicated Phone Line",
    price: 12500,
    description: "Get your own dedicated business phone number with custom greeting.",
    category: "phone"
  },
  {
    id: "mail-scanning",
    name: "Mail Scanning Service",
    price: 8500,
    description: "We'll scan and email your mail digitally for instant access.",
    category: "mail"
  },
  {
    id: "international-forwarding",
    name: "International Mail Forwarding",
    price: 25000,
    description: "Forward your mail to any international address.",
    category: "mail"
  },
  {
    id: "company-formation",
    name: "Company Formation Package",
    price: 75000,
    description: "Complete company registration and formation services.",
    category: "business"
  },
  {
    id: "registered-agent",
    name: "Registered Agent Service",
    price: 35000,
    description: "Act as your registered agent for legal document receipt.",
    category: "business"
  },
  {
    id: "virtual-receptionist-extra",
    name: "Extended Receptionist Hours (10hrs)",
    price: 20000,
    description: "Additional dedicated receptionist hours beyond your plan.",
    category: "phone"
  },
  {
    id: "coworking-passes",
    name: "Coworking Day Passes (5/month)",
    price: 45000,
    description: "Access to coworking spaces across our locations.",
    category: "meeting"
  }
];

// Billing cycle discount rates
export const BILLING_DISCOUNTS = {
  monthly: 0,
  quarterly: 0.05,  // 5% off
  biannual: 0.10,   // 10% off
  yearly: 0.15      // 15% off
} as const;

// Billing cycle multipliers (number of months)
export const BILLING_MONTHS = {
  monthly: 1,
  quarterly: 3,
  biannual: 6,
  yearly: 12
} as const;
