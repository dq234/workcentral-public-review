/**
 * Private Office Pricing Policy — SINGLE SOURCE OF TRUTH
 * 
 * Authority chain:
 * 1. DB table: private_office_pricing_policy (authoritative, changeable without redeploy)
 * 2. This file: compile-time fallback ONLY if DB fetch fails
 * 3. Base rate: ALWAYS from workspace_resources.monthly_rate
 * 
 * NO OTHER FILE may define private office pricing constants.
 */

import { supabase } from '@/integrations/supabase/client';

export type PrivateOfficeTenure = 'daily' | 'monthly' | 'quarterly' | 'bi_annual' | 'annual';

export interface TenurePolicy {
  tenure: PrivateOfficeTenure;
  months_equivalent: number;
  discount_rate: number;
  rounding_rule: string;
  label: string;
  sort_order: number;
  is_active: boolean;
}

export interface PrivateOfficePriceResult {
  subtotal: number;
  discount: number;
  total: number;
  tenure: PrivateOfficeTenure;
  monthsEquivalent: number;
  discountRate: number;
  breakdown: {
    monthlyRate: number;
    months: number;
    grossAmount: number;
    discountAmount: number;
    netAmount: number;
  };
}

// Compile-time fallback (mirrors DB seed exactly)
const FALLBACK_POLICIES: TenurePolicy[] = [
  { tenure: 'daily',      months_equivalent: 1/30, discount_rate: 0,     rounding_rule: 'nearest_1000', label: 'Daily',              sort_order: 1, is_active: true },
  { tenure: 'monthly',    months_equivalent: 1,    discount_rate: 0,     rounding_rule: 'nearest_1000', label: 'Monthly',             sort_order: 2, is_active: true },
  { tenure: 'quarterly',  months_equivalent: 3,    discount_rate: 0.05,  rounding_rule: 'nearest_1000', label: 'Quarterly (5% off)',  sort_order: 3, is_active: true },
  { tenure: 'bi_annual',  months_equivalent: 6,    discount_rate: 0.075, rounding_rule: 'nearest_1000', label: '6 Months (7.5% off)', sort_order: 4, is_active: true },
  { tenure: 'annual',     months_equivalent: 12,   discount_rate: 0.10,  rounding_rule: 'nearest_1000', label: 'Yearly (10% off)',    sort_order: 5, is_active: true },
];

// Cache for DB-fetched policies
let cachedPolicies: TenurePolicy[] | null = null;
let cacheTimestamp = 0;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Fetch tenure policies from DB, with fallback to compile-time constants.
 */
export async function fetchTenurePolicies(): Promise<TenurePolicy[]> {
  const now = Date.now();
  if (cachedPolicies && (now - cacheTimestamp) < CACHE_TTL_MS) {
    return cachedPolicies;
  }

  try {
    const { data, error } = await supabase
      .from('private_office_pricing_policy')
      .select('tenure, months_equivalent, discount_rate, rounding_rule, label, sort_order, is_active')
      .eq('is_active', true)
      .order('sort_order');

    if (error || !data || data.length === 0) {
      console.warn('Failed to fetch pricing policy from DB, using fallback:', error?.message);
      return FALLBACK_POLICIES;
    }

    cachedPolicies = data as TenurePolicy[];
    cacheTimestamp = now;
    return cachedPolicies;
  } catch (err) {
    console.warn('Pricing policy fetch error, using fallback:', err);
    return FALLBACK_POLICIES;
  }
}

/**
 * Get a single tenure policy by tenure key.
 */
export async function getTenurePolicy(tenure: PrivateOfficeTenure): Promise<TenurePolicy | undefined> {
  const policies = await fetchTenurePolicies();
  return policies.find(p => p.tenure === tenure);
}

/**
 * Map DurationInfo.type to PrivateOfficeTenure.
 * The booking wizard uses 'half-yearly', the policy table uses 'bi_annual'.
 */
export function mapDurationTypeToTenure(durationType: string): PrivateOfficeTenure {
  switch (durationType) {
    case 'daily': return 'daily';
    case 'monthly': return 'monthly';
    case 'quarterly': return 'quarterly';
    case 'half-yearly': return 'bi_annual';
    case 'yearly': return 'annual';
    default: return 'monthly';
  }
}

/**
 * Apply rounding rule to a price.
 */
function applyRounding(amount: number, rule: string): number {
  switch (rule) {
    case 'nearest_1000':
      return Math.round(amount / 1000) * 1000;
    case 'floor_1000':
      return Math.floor(amount / 1000) * 1000;
    case 'ceil_1000':
      return Math.ceil(amount / 1000) * 1000;
    default:
      return Math.round(amount);
  }
}

/**
 * CANONICAL PRICING FUNCTION for Private Offices.
 * 
 * @param monthlyRate - From workspace_resources.monthly_rate (base authority)
 * @param tenure - The tenure tier
 * @param quantity - Number of tenure periods (e.g., 2 quarters)
 * @returns Complete price breakdown
 */
export async function calculatePrivateOfficePrice(
  monthlyRate: number,
  tenure: PrivateOfficeTenure,
  quantity: number = 1
): Promise<PrivateOfficePriceResult> {
  const policy = await getTenurePolicy(tenure);
  
  if (!policy) {
    throw new Error(`Unknown tenure: ${tenure}`);
  }

  const months = policy.months_equivalent * quantity;
  const grossAmount = monthlyRate * months;
  const discountAmount = grossAmount * policy.discount_rate;
  const netAmount = applyRounding(grossAmount - discountAmount, policy.rounding_rule);

  return {
    subtotal: grossAmount,
    discount: discountAmount,
    total: netAmount,
    tenure,
    monthsEquivalent: policy.months_equivalent,
    discountRate: policy.discount_rate,
    breakdown: {
      monthlyRate,
      months,
      grossAmount,
      discountAmount,
      netAmount,
    },
  };
}

/**
 * Synchronous version using fallback policies (for use in calculateTotal where async isn't feasible).
 * Uses the same constants as the DB seed.
 */
export function calculatePrivateOfficePriceSync(
  monthlyRate: number,
  tenure: PrivateOfficeTenure,
  quantity: number = 1
): PrivateOfficePriceResult {
  const policy = (cachedPolicies || FALLBACK_POLICIES).find(p => p.tenure === tenure);
  
  if (!policy) {
    throw new Error(`Unknown tenure: ${tenure}`);
  }

  const months = policy.months_equivalent * quantity;
  const grossAmount = monthlyRate * months;
  const discountAmount = grossAmount * policy.discount_rate;
  const netAmount = applyRounding(grossAmount - discountAmount, policy.rounding_rule);

  return {
    subtotal: grossAmount,
    discount: discountAmount,
    total: netAmount,
    tenure,
    monthsEquivalent: policy.months_equivalent,
    discountRate: policy.discount_rate,
    breakdown: {
      monthlyRate,
      months,
      grossAmount,
      discountAmount,
      netAmount,
    },
  };
}
