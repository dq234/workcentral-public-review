import { VATCalculationService, VATConfig } from './VATCalculationService';

export interface ProrationPeriod {
  start: Date;
  end: Date;
}

export interface SubscriptionChange {
  fromPlanPrice: number;
  toPlanPrice: number;
  changeDate: Date;
  billingPeriodStart: Date;
  billingPeriodEnd: Date;
}

export interface ProrationResult {
  creditAmount: number;
  chargeAmount: number;
  netAdjustment: number;
  vatAmount: number;
  totalAdjustment: number;
  remainingDays: number;
  totalDays: number;
  description: string;
}

export class ProrationService {
  /**
   * Calculate prorated amount for subscription changes
   */
  static calculateProration(
    change: SubscriptionChange,
    vatConfig: VATConfig
  ): ProrationResult {
    const totalDays = this.getDaysBetween(change.billingPeriodStart, change.billingPeriodEnd);
    const remainingDays = this.getDaysBetween(change.changeDate, change.billingPeriodEnd);
    
    // Calculate daily rates (VAT inclusive)
    const fromDailyRate = change.fromPlanPrice / totalDays;
    const toDailyRate = change.toPlanPrice / totalDays;
    
    // Credit for unused portion of old plan
    const creditAmount = fromDailyRate * remainingDays;
    
    // Charge for new plan for remaining period
    const chargeAmount = toDailyRate * remainingDays;
    
    // Net adjustment (positive = charge, negative = credit)
    const netAdjustment = chargeAmount - creditAmount;
    
    // Calculate VAT on the net adjustment
    const vatCalc = VATCalculationService.calculateVAT(
      Math.abs(netAdjustment),
      vatConfig,
      vatConfig.vatInclusivePricing
    );
    
    const vatAmount = netAdjustment >= 0 ? vatCalc.vatAmount : -vatCalc.vatAmount;
    const totalAdjustment = netAdjustment + (netAdjustment >= 0 ? 0 : 0); // VAT is already included in inclusive pricing
    
    const description = this.generateProrationDescription(
      change.fromPlanPrice,
      change.toPlanPrice,
      remainingDays,
      totalDays,
      netAdjustment
    );

    return {
      creditAmount: Math.round(creditAmount * 100) / 100,
      chargeAmount: Math.round(chargeAmount * 100) / 100,
      netAdjustment: Math.round(netAdjustment * 100) / 100,
      vatAmount: Math.round(vatAmount * 100) / 100,
      totalAdjustment: Math.round(totalAdjustment * 100) / 100,
      remainingDays,
      totalDays,
      description
    };
  }

  /**
   * Calculate prorated refund for subscription cancellation
   */
  static calculateCancellationRefund(
    currentPlanPrice: number,
    cancellationDate: Date,
    billingPeriodStart: Date,
    billingPeriodEnd: Date,
    vatConfig: VATConfig
  ): ProrationResult {
    const totalDays = this.getDaysBetween(billingPeriodStart, billingPeriodEnd);
    const usedDays = this.getDaysBetween(billingPeriodStart, cancellationDate);
    const remainingDays = Math.max(0, totalDays - usedDays);
    
    const dailyRate = currentPlanPrice / totalDays;
    const refundAmount = dailyRate * remainingDays;
    
    const vatCalc = VATCalculationService.calculateVAT(
      refundAmount,
      vatConfig,
      vatConfig.vatInclusivePricing
    );

    const description = `Refund for ${remainingDays} unused days of ${totalDays} day billing period`;

    return {
      creditAmount: Math.round(refundAmount * 100) / 100,
      chargeAmount: 0,
      netAdjustment: -Math.round(refundAmount * 100) / 100,
      vatAmount: -Math.round(vatCalc.vatAmount * 100) / 100,
      totalAdjustment: -Math.round(refundAmount * 100) / 100,
      remainingDays,
      totalDays,
      description
    };
  }

  /**
   * Calculate prorated charge for mid-cycle addition
   */
  static calculateMidCycleAddition(
    addonPrice: number,
    additionDate: Date,
    billingPeriodStart: Date,
    billingPeriodEnd: Date,
    vatConfig: VATConfig
  ): ProrationResult {
    const totalDays = this.getDaysBetween(billingPeriodStart, billingPeriodEnd);
    const remainingDays = this.getDaysBetween(additionDate, billingPeriodEnd);
    
    const dailyRate = addonPrice / totalDays;
    const proRatedCharge = dailyRate * remainingDays;
    
    const vatCalc = VATCalculationService.calculateVAT(
      proRatedCharge,
      vatConfig,
      vatConfig.vatInclusivePricing
    );

    const description = `Pro-rated charge for ${remainingDays} days of ${totalDays} day billing period`;

    return {
      creditAmount: 0,
      chargeAmount: Math.round(proRatedCharge * 100) / 100,
      netAdjustment: Math.round(proRatedCharge * 100) / 100,
      vatAmount: Math.round(vatCalc.vatAmount * 100) / 100,
      totalAdjustment: Math.round(proRatedCharge * 100) / 100,
      remainingDays,
      totalDays,
      description
    };
  }

  /**
   * Get number of days between two dates
   */
  private static getDaysBetween(startDate: Date, endDate: Date): number {
    const timeDiff = endDate.getTime() - startDate.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  }

  /**
   * Generate human-readable description for proration
   */
  private static generateProrationDescription(
    fromPrice: number,
    toPrice: number,
    remainingDays: number,
    totalDays: number,
    netAdjustment: number
  ): string {
    const isUpgrade = toPrice > fromPrice;
    const action = isUpgrade ? 'upgrade' : 'downgrade';
    const adjustmentType = netAdjustment >= 0 ? 'charge' : 'credit';
    
    return `Pro-rated ${adjustmentType} for ${action} with ${remainingDays} days remaining in ${totalDays} day billing period`;
  }

  /**
   * Format proration period for display
   */
  static formatPeriod(start: Date, end: Date): string {
    const startStr = start.toLocaleDateString();
    const endStr = end.toLocaleDateString();
    const days = this.getDaysBetween(start, end);
    
    return `${startStr} - ${endStr} (${days} days)`;
  }
}