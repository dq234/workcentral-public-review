
export interface VirtualOfficeAddress {
  id: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface VirtualOfficeSubscription {
  id: string;
  startDate: string;
  expiryDate: string;
  status: 'active' | 'expired' | 'pending';
  billingCycle: 'monthly' | 'yearly';
  autoRenew: boolean;
  nextBillingDate: string;
}

export interface MailItem {
  id: string;
  receivedDate: string;
  sender: string;
  description: string;
  status: 'new' | 'viewed' | 'forwarded' | 'archived';
  type: 'letter' | 'package' | 'document';
  imageUrl?: string;
  forwardingAddress?: string;
  forwardingDate?: string;
}

export interface PhoneService {
  number: string;
  callsThisMonth: number;
  minutesUsed: number;
  minutesTotal: number;
}

export interface VirtualOfficeData {
  id: string;
  plan: 'basic' | 'standard' | 'premium';
  status: 'active' | 'pending' | 'suspended';
  address: VirtualOfficeAddress;
  subscription: VirtualOfficeSubscription;
  addOns: string[];
  mailStats: {
    newItems: number;
    forwardedItems: number;
    totalItems: number;
  };
  mail: MailItem[];
  phoneService: PhoneService | null;
  activatedAt: string;
  phoneNumber?: string;
  meetingHours?: number;
  features?: string[];
}

export interface VirtualOfficeHookResult {
  virtualOffice: VirtualOfficeData | null;
  loading: boolean;
  error: Error | null;
  fetchVirtualOffice: () => Promise<VirtualOfficeData | null>;
  forwardMail: (mailId: string, forwardingAddress: string) => Promise<boolean | null>;
  archiveMail: (mailId: string) => Promise<boolean | null>;
  updateAddress: (addressId: string) => Promise<boolean | null>;
}
