
import { virtualOfficePlans, virtualOfficeAddOns } from './constants';

// Format price with currency symbol
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
};

// Calculate total price based on selected plan, billing cycle, and add-ons
export const calculateTotalPrice = (
  selectedPlan: string,
  billingCycle: "monthly" | "quarterly" | "yearly",
  selectedAddOns: string[]
): number => {
  const selectedPlanDetails = virtualOfficePlans.find(plan => plan.id === selectedPlan);
  if (!selectedPlanDetails) return 0;
  
  let basePrice = selectedPlanDetails.monthlyPrice;
  let multiplier = 1;
  let discountFactor = 1;
  
  switch(billingCycle) {
    case "quarterly":
      multiplier = 3;
      discountFactor = 0.95; // 5% discount
      break;
    case "yearly":
      multiplier = 12;
      discountFactor = 0.85; // 15% discount
      basePrice = selectedPlanDetails.yearlyPrice / 12;
      break;
    default:
      // Monthly - no changes
      break;
  }
  
  // Calculate the base plan price with applicable discount
  const planPrice = basePrice * multiplier * discountFactor;
  
  // Add the price of selected add-ons
  const addOnsPrice = selectedAddOns.reduce((total, addonId) => {
    const addon = virtualOfficeAddOns.find(a => a.id === addonId);
    return total + (addon ? addon.price : 0);
  }, 0);
  
  return planPrice + (addOnsPrice * multiplier);
};

// Calculate savings percentage for yearly billing
export const calculateSavings = (planId: string): number => {
  const plan = virtualOfficePlans.find(p => p.id === planId);
  if (!plan) return 0;
  
  const monthlyTotal = plan.monthlyPrice * 12;
  const yearlySavings = monthlyTotal - plan.yearlyPrice;
  return Math.round((yearlySavings / monthlyTotal) * 100);
};

// Calculate savings percentage for quarterly billing
export const calculateQuarterlySavings = (): number => {
  return 5; // Hardcoded 5% discount for quarterly billing
};
