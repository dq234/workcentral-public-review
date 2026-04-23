export type BillingCycle = 'monthly' | 'quarterly' | 'biannual' | 'yearly';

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
  billingCycle: BillingCycle;
  autoRenew: boolean;
  nextBillingDate: string;
}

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

export interface VirtualOfficeFormData {
  planType: string;
  billingCycle: BillingCycle;
  addOns: string[];
  contactInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    company: string;
  };
  termsAgreed: boolean;
}

export interface VirtualOfficeFormProps {
  onSubmit: (formData: VirtualOfficeFormData) => void;
  isSubmitting?: boolean;
}

export type PaymentGateway = 'paystack' | 'flutterwave' | 'stripe';

export interface SubscriptionWizardState {
  step: number;
  selectedPlan: string;
  billingCycle: BillingCycle;
  selectedAddOns: string[];
  contactInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    companyName: string;
    businessType?: string;
  };
  paymentGateway?: PaymentGateway;
  termsAgreed: boolean;
}
