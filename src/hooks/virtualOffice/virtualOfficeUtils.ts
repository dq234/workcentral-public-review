
import { VirtualOfficeAddress, VirtualOfficeData } from './types';

// Default virtual office locations
export const virtualOfficeLocations: VirtualOfficeAddress[] = [
  {
    id: "lagos-alaka",
    street: "5 Alhaji Tokan Street, Alaka Estate, Surulere",
    city: "Lagos",
    state: "Lagos",
    postalCode: "101283",
    country: "Nigeria"
  },
  {
    id: "lagos-ogunlana",
    street: "8 Ayinde Giwa Street, Off Ogunlana Drive, Surulere",
    city: "Lagos",
    state: "Lagos",
    postalCode: "101283",
    country: "Nigeria"
  },
  {
    id: "lagos-ilupeju",
    street: "9B Tinubu Road, Ilupeju",
    city: "Lagos",
    state: "Lagos",
    postalCode: "100261",
    country: "Nigeria"
  }
];

// Create virtual office data from user selection
export const createVirtualOfficeFromSelection = (
  selectionData: any
): VirtualOfficeData => {
  const virtualOfficeData: VirtualOfficeData = {
    id: "vo-" + selectionData.id,
    plan: selectionData.plan as 'basic' | 'standard' | 'premium',
    status: 'active',
    address: {
      id: "lagos-alaka",
      street: "5 Alhaji Tokan Street, Alaka Estate, Surulere",
      city: "Lagos",
      state: "Lagos",
      postalCode: "101283",
      country: "Nigeria"
    },
    subscription: {
      id: "sub-1",
      startDate: new Date(selectionData.created_at).toISOString(),
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      status: 'active',
      billingCycle: 'monthly',
      autoRenew: true,
      nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
    addOns: [],
    mailStats: {
      newItems: 3,
      forwardedItems: 2,
      totalItems: 8
    },
    mail: [
      {
        id: "mail-1",
        receivedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        sender: "Nigerian Tax Authority",
        description: "Tax compliance document",
        status: 'new',
        type: 'letter'
      },
      {
        id: "mail-2",
        receivedDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        sender: "First Bank of Nigeria",
        description: "Banking correspondence",
        status: 'new',
        type: 'document'
      },
      {
        id: "mail-3",
        receivedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        sender: "Lagos State Government",
        description: "Business registration confirmation",
        status: 'new',
        type: 'document'
      },
      {
        id: "mail-4",
        receivedDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        sender: "DHL Express",
        description: "Package delivery (small)",
        status: 'forwarded',
        type: 'package',
        forwardingAddress: "25 Admiralty Way, Lekki Phase 1, Lagos",
        forwardingDate: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "mail-5",
        receivedDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        sender: "Zenith Bank",
        description: "Cheque book delivery",
        status: 'forwarded',
        type: 'package',
        forwardingAddress: "25 Admiralty Way, Lekki Phase 1, Lagos",
        forwardingDate: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "mail-6",
        receivedDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        sender: "Corporate Affairs Commission",
        description: "Certificate of incorporation",
        status: 'archived',
        type: 'document'
      }
    ],
    phoneService: selectionData.phone_service ? {
      number: "+234 701 234 5678",
      callsThisMonth: 12,
      minutesUsed: 47,
      minutesTotal: 100
    } : null,
    activatedAt: new Date(selectionData.created_at).toISOString(),
    phoneNumber: selectionData.phone_service ? "+234 701 234 5678" : undefined,
    meetingHours: selectionData.plan === 'standard' ? 2 : selectionData.plan === 'premium' ? 8 : undefined,
    features: getPlanFeatures(selectionData.plan)
  };

  // Add add-ons based on selection
  if (selectionData.mail_handling) virtualOfficeData.addOns.push('Mail Handling');
  if (selectionData.phone_service) virtualOfficeData.addOns.push('Phone Service');
  if (selectionData.reception_service) virtualOfficeData.addOns.push('Reception Service');

  return virtualOfficeData;
};

// Get features based on plan
export const getPlanFeatures = (plan: string): string[] => {
  if (plan === 'basic') {
    return [
      "Premium business address",
      "Mail handling (5 letters/month)",
      "Mail notifications",
      "Mail forwarding (fees apply)",
      "Business registration address"
    ];
  } else if (plan === 'standard') {
    return [
      "Premium business address",
      "Mail handling (15 letters/month)",
      "Mail notifications",
      "Mail forwarding (fees apply)",
      "Business registration address",
      "Dedicated phone number",
      "Call answering service",
      "Message forwarding",
      "2 hours meeting room usage/month"
    ];
  } else {
    return [
      "Premium business address",
      "Unlimited mail handling",
      "Priority mail notifications",
      "Free mail forwarding (up to 10 letters/month)",
      "Business registration address",
      "Dedicated phone number with custom greeting",
      "Professional call answering service",
      "Call screening and routing",
      "Message forwarding (SMS & email)",
      "8 hours meeting room usage/month",
      "Dedicated account manager",
      "Company nameplate in lobby directory"
    ];
  }
};
