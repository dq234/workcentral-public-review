/**
 * Proration calculation utilities for billing
 * Truth-based: No magic constants, all calculations explainable
 */

export interface ProrationInput {
  oldPlanAmount: number;  // monthly normalized
  newPlanAmount: number;  // monthly normalized
  periodStart: Date;
  periodEnd: Date;
  effectiveDate: Date;
  oldSeats?: number;
  newSeats?: number;
  seatPrice?: number;
  currency?: string;
}

export interface ProrationResult {
  amount: number;
  direction: 'charge' | 'credit';
  currency: string;
  breakdown: ProrationBreakdown;
}

export interface ProrationBreakdown {
  totalDays: number;
  remainingDays: number;
  usedDays: number;
  dailyRateOld: number;
  dailyRateNew: number;
  oldPlanCredit: number;
  newPlanCharge: number;
  seatDelta: number;
  seatProration: number;
  explanation: string;
}

/**
 * Calculate proration for mid-cycle plan change
 * Uses day-based proration for accuracy
 */
export function calculateProration(input: ProrationInput): ProrationResult {
  const {
    oldPlanAmount,
    newPlanAmount,
    periodStart,
    periodEnd,
    effectiveDate,
    oldSeats = 1,
    newSeats = 1,
    seatPrice = 0,
    currency = 'NGN'
  } = input;

  // Calculate days
  const totalMs = periodEnd.getTime() - periodStart.getTime();
  const totalDays = Math.ceil(totalMs / (1000 * 60 * 60 * 24));
  
  const usedMs = effectiveDate.getTime() - periodStart.getTime();
  const usedDays = Math.max(0, Math.ceil(usedMs / (1000 * 60 * 60 * 24)));
  
  const remainingDays = Math.max(0, totalDays - usedDays);

  // Calculate old plan total (base + seats)
  const oldPlanTotal = oldPlanAmount + (oldSeats * seatPrice);
  const newPlanTotal = newPlanAmount + (newSeats * seatPrice);

  // Daily rates
  const dailyRateOld = totalDays > 0 ? oldPlanTotal / totalDays : 0;
  const dailyRateNew = totalDays > 0 ? newPlanTotal / totalDays : 0;

  // Credit for unused portion of old plan
  const oldPlanCredit = dailyRateOld * remainingDays;

  // Charge for new plan for remaining period
  const newPlanCharge = dailyRateNew * remainingDays;

  // Seat delta calculation
  const seatDelta = newSeats - oldSeats;
  const seatProration = seatDelta * seatPrice * (remainingDays / totalDays);

  // Net amount
  const netAmount = newPlanCharge - oldPlanCredit;
  const direction: 'charge' | 'credit' = netAmount >= 0 ? 'charge' : 'credit';
  const amount = Math.abs(netAmount);

  // Build explanation
  const explanation = buildExplanation({
    totalDays,
    usedDays,
    remainingDays,
    oldPlanTotal,
    newPlanTotal,
    oldPlanCredit,
    newPlanCharge,
    netAmount,
    direction,
    currency
  });

  return {
    amount: Math.round(amount * 100) / 100, // Round to 2 decimals
    direction,
    currency,
    breakdown: {
      totalDays,
      remainingDays,
      usedDays,
      dailyRateOld: Math.round(dailyRateOld * 100) / 100,
      dailyRateNew: Math.round(dailyRateNew * 100) / 100,
      oldPlanCredit: Math.round(oldPlanCredit * 100) / 100,
      newPlanCharge: Math.round(newPlanCharge * 100) / 100,
      seatDelta,
      seatProration: Math.round(seatProration * 100) / 100,
      explanation
    }
  };
}

interface ExplanationParams {
  totalDays: number;
  usedDays: number;
  remainingDays: number;
  oldPlanTotal: number;
  newPlanTotal: number;
  oldPlanCredit: number;
  newPlanCharge: number;
  netAmount: number;
  direction: 'charge' | 'credit';
  currency: string;
}

function buildExplanation(params: ExplanationParams): string {
  const {
    totalDays,
    usedDays,
    remainingDays,
    oldPlanTotal,
    newPlanTotal,
    oldPlanCredit,
    newPlanCharge,
    netAmount,
    direction,
    currency
  } = params;

  const formatAmount = (amt: number) => 
    new Intl.NumberFormat('en-NG', { style: 'currency', currency }).format(amt);

  const lines = [
    `Billing Period: ${totalDays} days`,
    `Days Used: ${usedDays} days`,
    `Days Remaining: ${remainingDays} days`,
    ``,
    `Old Plan Monthly: ${formatAmount(oldPlanTotal)}`,
    `New Plan Monthly: ${formatAmount(newPlanTotal)}`,
    ``,
    `Credit for Unused: ${formatAmount(oldPlanCredit)}`,
    `Charge for New Plan: ${formatAmount(newPlanCharge)}`,
    ``,
    `Net ${direction === 'charge' ? 'Charge' : 'Credit'}: ${formatAmount(Math.abs(netAmount))}`
  ];

  return lines.join('\n');
}

/**
 * Validate proration inputs
 */
export function validateProrationInput(input: ProrationInput): string | null {
  if (input.periodEnd <= input.periodStart) {
    return 'Period end must be after period start';
  }
  
  if (input.effectiveDate < input.periodStart) {
    return 'Effective date cannot be before period start';
  }
  
  if (input.effectiveDate > input.periodEnd) {
    return 'Effective date cannot be after period end';
  }
  
  if (input.oldPlanAmount < 0 || input.newPlanAmount < 0) {
    return 'Plan amounts cannot be negative';
  }
  
  return null;
}

/**
 * Format NGN currency
 */
export function formatNGN(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}
