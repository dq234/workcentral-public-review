
// Subscription plan constants with proper UUIDs
export const BILLING_PLAN_IDS = {
  FREE_TRIAL: '550e8400-e29b-41d4-a716-446655440001',
  STARTER: '550e8400-e29b-41d4-a716-446655440002', 
  PROFESSIONAL: '550e8400-e29b-41d4-a716-446655440003',
  ENTERPRISE: '550e8400-e29b-41d4-a716-446655440004'
} as const;

export const DEFAULT_BILLING_PLANS = [
  {
    id: BILLING_PLAN_IDS.FREE_TRIAL,
    name: 'Free Trial',
    description: 'Limited access to basic features - 1 month duration',
    price: 0,
    billing_period: 'monthly',
    features: ['Basic CRM (5 contacts)', '1 Workspace', 'Email Support'],
    is_active: true
  },
  {
    id: BILLING_PLAN_IDS.STARTER,
    name: 'Starter',
    description: 'Perfect for small businesses',
    price: 29.99,
    billing_period: 'monthly',
    features: ['Full CRM (100 contacts)', '3 Workspaces', 'Basic Analytics', 'Email Support', 'Digital Tools Access'],
    is_active: true
  },
  {
    id: BILLING_PLAN_IDS.PROFESSIONAL,
    name: 'Professional', 
    description: 'Advanced features for growing teams',
    price: 79.99,
    billing_period: 'monthly',
    features: ['Unlimited CRM', '10 Workspaces', 'Advanced Analytics', 'Priority Support', 'All Digital Tools', 'API Access'],
    is_active: true
  },
  {
    id: BILLING_PLAN_IDS.ENTERPRISE,
    name: 'Enterprise',
    description: 'Complete solution for large organizations', 
    price: 199.99,
    billing_period: 'monthly',
    features: ['Unlimited Everything', 'Custom Workspaces', 'Advanced Analytics', '24/7 Support', 'All Digital Tools', 'API Access', 'Custom Integrations'],
    is_active: true
  }
];
