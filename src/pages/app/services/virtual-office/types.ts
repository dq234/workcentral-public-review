
export type BillingCycle = 'monthly' | 'quarterly' | 'biannual' | 'yearly';

export interface VirtualOfficePlan {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  quarterlyPrice: number;
  biannualPrice: number;
  yearlyPrice: number;
  features: string[];
  recommended: boolean;
  popular?: boolean;
}

export interface VirtualOfficeAddOn {
  id: string;
  name: string;
  price: number;
  description: string;
  category?: 'mail' | 'phone' | 'meeting' | 'business';
}
