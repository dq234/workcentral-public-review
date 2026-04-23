// Single source of truth for booking pricing calculations
import { WorkspaceResource, ServiceAddon } from '@/hooks/useWorkspaceResources';
import { mapDurationTypeToTenure, calculatePrivateOfficePriceSync } from '@/config/privateOfficePricingPolicy';

export interface SelectedAddon {
  addon: ServiceAddon;
  quantity: number;
}

export interface DurationInfo {
  type: 'hourly' | 'daily' | 'monthly' | 'quarterly' | 'half-yearly' | 'yearly';
  value: number;
}

export interface PricingLineItem {
  description: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  type: 'base' | 'addon' | 'discount';
}

export interface PricingBreakdown {
  base: number;
  addonsSubtotal: number;
  discount: number;
  discountReason?: string;
  total: number;
  items: PricingLineItem[];
}

/**
 * Compute a complete pricing breakdown for a booking.
 * This is the SINGLE SOURCE OF TRUTH for all pricing calculations.
 */
export function computeBookingPricingBreakdown(
  resource: WorkspaceResource,
  durationInfo: DurationInfo,
  addons: SelectedAddon[],
  attendees: number,
  couponDiscount: number = 0,
  couponCode?: string
): PricingBreakdown {
  const items: PricingLineItem[] = [];
  let basePrice = 0;
  let baseDescription = '';
  let rateUsed = 0;

  // Calculate base price
  // For private offices, delegate to the canonical pricing policy
  const isPrivateOffice = resource.service_category === 'private-office';
  
  if (isPrivateOffice && ['monthly', 'quarterly', 'half-yearly', 'yearly', 'daily'].includes(durationInfo.type)) {
    const tenure = mapDurationTypeToTenure(durationInfo.type);
    const result = calculatePrivateOfficePriceSync(resource.monthly_rate || 0, tenure, durationInfo.value);
    basePrice = result.total;
    rateUsed = result.breakdown.netAmount / durationInfo.value; // per-period rate
    const tenureLabel = durationInfo.type === 'half-yearly' ? '6-Month Term' :
                        durationInfo.type === 'yearly' ? 'Annual Term' :
                        durationInfo.type === 'quarterly' ? `Quarterly (${durationInfo.value} quarter${durationInfo.value > 1 ? 's' : ''})` :
                        durationInfo.type === 'daily' ? `${durationInfo.value} day${durationInfo.value > 1 ? 's' : ''}` :
                        `${durationInfo.value} month${durationInfo.value > 1 ? 's' : ''}`;
    baseDescription = `${resource.name} - ${tenureLabel}`;
  } else {
    switch (durationInfo.type) {
      case 'hourly':
        rateUsed = resource.hourly_rate || 0;
        basePrice = rateUsed * durationInfo.value;
        baseDescription = `${resource.name} - ${durationInfo.value} hour${durationInfo.value > 1 ? 's' : ''}`;
        break;
      case 'daily':
        rateUsed = resource.daily_rate || 0;
        basePrice = rateUsed * durationInfo.value;
        baseDescription = `${resource.name} - ${durationInfo.value} day${durationInfo.value > 1 ? 's' : ''}`;
        break;
      case 'monthly':
        rateUsed = resource.monthly_rate || 0;
        basePrice = rateUsed * durationInfo.value;
        baseDescription = `${resource.name} - ${durationInfo.value} month${durationInfo.value > 1 ? 's' : ''}`;
        break;
      case 'quarterly':
        const quarterlyRate = (resource.monthly_rate || 0) * 3;
        const quarterlyDiscount = quarterlyRate * (resource.quarterly_discount_percent / 100);
        rateUsed = quarterlyRate - quarterlyDiscount;
        basePrice = rateUsed * durationInfo.value;
        baseDescription = `${resource.name} - Quarterly (${durationInfo.value} quarter${durationInfo.value > 1 ? 's' : ''})`;
        break;
      case 'half-yearly':
        const halfYearlyRate = (resource.monthly_rate || 0) * 6;
        const halfYearlyDiscount = halfYearlyRate * ((resource.half_yearly_discount_percent || 7.5) / 100);
        rateUsed = halfYearlyRate - halfYearlyDiscount;
        basePrice = rateUsed * durationInfo.value;
        baseDescription = `${resource.name} - 6-Month Term`;
        break;
      case 'yearly':
        const yearlyRate = (resource.monthly_rate || 0) * 12;
        const yearlyDiscount = yearlyRate * (resource.yearly_discount_percent / 100);
        rateUsed = yearlyRate - yearlyDiscount;
        basePrice = rateUsed * durationInfo.value;
        baseDescription = `${resource.name} - Annual Term`;
        break;
    }
  }

  // Add base line item
  items.push({
    description: baseDescription,
    quantity: durationInfo.value,
    unit_price: rateUsed,
    total_amount: basePrice,
    type: 'base'
  });

  // Calculate addons with correct multiplier
  const durationMultiplier = 
    durationInfo.type === 'quarterly' ? 3 : 
    durationInfo.type === 'half-yearly' ? 6 : 
    durationInfo.type === 'yearly' ? 12 : 
    durationInfo.value;

  let addonsSubtotal = 0;

  addons.forEach(({ addon }) => {
    let addonTotal = 0;
    let quantity = 1;
    let unitPrice = addon.price;

    switch (addon.price_type) {
      case 'per_person':
        // ALWAYS multiply by attendee count for per_person add-ons
        quantity = attendees;
        addonTotal = addon.price * attendees;
        break;
      case 'per_hour':
        quantity = durationInfo.type === 'hourly' ? durationInfo.value : 1;
        addonTotal = addon.price * quantity;
        break;
      case 'per_month':
        // For private offices, multiply by number of months
        quantity = resource.service_category === 'private-office' ? durationMultiplier : 1;
        addonTotal = addon.price * quantity;
        break;
      default:
        // Flat rate
        addonTotal = addon.price;
        break;
    }

    addonsSubtotal += addonTotal;

    items.push({
      description: addon.name + (addon.price_type === 'per_person' ? ` (${attendees} attendees)` : ''),
      quantity,
      unit_price: unitPrice,
      total_amount: addonTotal,
      type: 'addon'
    });
  });

  // Apply discount if any
  const subtotalBeforeDiscount = basePrice + addonsSubtotal;
  const discountToApply = Math.min(couponDiscount, subtotalBeforeDiscount);

  if (discountToApply > 0) {
    items.push({
      description: couponCode ? `Discount (Coupon: ${couponCode})` : 'Discount',
      quantity: 1,
      unit_price: -discountToApply,
      total_amount: -discountToApply,
      type: 'discount'
    });
  }

  const total = subtotalBeforeDiscount - discountToApply;

  return {
    base: basePrice,
    addonsSubtotal,
    discount: discountToApply,
    discountReason: couponCode ? `Coupon: ${couponCode}` : undefined,
    total: Math.max(0, total),
    items
  };
}

/**
 * Simple total calculation (for backward compatibility)
 */
export function calculateBookingTotal(
  resource: WorkspaceResource,
  durationInfo: DurationInfo,
  addons: SelectedAddon[],
  attendees: number,
  couponDiscount: number = 0
): number {
  return computeBookingPricingBreakdown(resource, durationInfo, addons, attendees, couponDiscount).total;
}
