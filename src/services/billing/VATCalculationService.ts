/**
 * VATCalculationService — all rates resolved from DB policy via get_applicable_tax_policy RPC.
 * No hardcoded VAT rates. The DEFAULT_VAT_RATE fallback is 0 (safe-fail).
 */

import { supabase } from '@/integrations/supabase/client';

export interface VATConfig {
  vatRate: number;
  isVATRegistered: boolean;
  vatInclusivePricing: boolean;
  vatNumber?: string;
}

export interface VATCalculationResult {
  netAmount: number;
  vatAmount: number;
  grossAmount: number;
  vatRate: number;
}

export interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  vatRate?: number;
}

export class VATCalculationService {
  /**
   * Resolve VAT rate from DB policy. Returns fractional rate (e.g. 0.075).
   */
  static async getVatRate(params: {
    locationId?: string | null;
    serviceCategory?: string | null;
    date?: string;
  }): Promise<{ vatRate: number; isExempt: boolean }> {
    try {
      const { data } = await supabase.rpc('get_applicable_tax_policy', {
        p_location_id: params.locationId ?? null,
        p_service_category: params.serviceCategory ?? null,
        p_date: params.date ?? new Date().toISOString().split('T')[0]
      });
      if (data && Array.isArray(data) && data.length > 0) {
        const policy = data[0];
        return {
          vatRate: policy.vat_rate ?? 0,
          isExempt: policy.is_tax_exempt ?? false
        };
      }
      if (data && !Array.isArray(data)) {
        return {
          vatRate: (data as any).vat_rate ?? 0,
          isExempt: (data as any).is_tax_exempt ?? (data as any).is_exempt ?? false
        };
      }
    } catch (e) {
      console.error('Failed to resolve tax policy from DB:', e);
    }
    return { vatRate: 0, isExempt: false };
  }

  /**
   * Calculate VAT for a single amount using a pre-resolved vatRate.
   */
  static calculateVAT(
    amount: number,
    config: VATConfig,
    isVATInclusive = true
  ): VATCalculationResult {
    const vatRate = config.isVATRegistered ? config.vatRate : 0;

    if (isVATInclusive || config.vatInclusivePricing) {
      const grossAmount = amount;
      const netAmount = grossAmount / (1 + vatRate);
      const vatAmount = grossAmount - netAmount;

      return {
        netAmount: Math.round(netAmount * 100) / 100,
        vatAmount: Math.round(vatAmount * 100) / 100,
        grossAmount: Math.round(grossAmount * 100) / 100,
        vatRate
      };
    } else {
      const netAmount = amount;
      const vatAmount = netAmount * vatRate;
      const grossAmount = netAmount + vatAmount;

      return {
        netAmount: Math.round(netAmount * 100) / 100,
        vatAmount: Math.round(vatAmount * 100) / 100,
        grossAmount: Math.round(grossAmount * 100) / 100,
        vatRate
      };
    }
  }

  /**
   * Calculate VAT for multiple line items
   */
  static calculateLineItemsVAT(
    lineItems: LineItem[],
    config: VATConfig
  ): {
    lineItems: Array<LineItem & VATCalculationResult>;
    totals: VATCalculationResult;
  } {
    const calculatedLineItems = lineItems.map(item => {
      const itemVATRate = item.vatRate ?? config.vatRate;
      const lineTotal = item.quantity * item.unitPrice;
      
      const vatCalc = this.calculateVAT(
        lineTotal,
        { ...config, vatRate: itemVATRate },
        config.vatInclusivePricing
      );

      return { ...item, ...vatCalc };
    });

    const totals = calculatedLineItems.reduce(
      (acc, item) => ({
        netAmount: acc.netAmount + item.netAmount,
        vatAmount: acc.vatAmount + item.vatAmount,
        grossAmount: acc.grossAmount + item.grossAmount,
        vatRate: config.vatRate
      }),
      { netAmount: 0, vatAmount: 0, grossAmount: 0, vatRate: config.vatRate }
    );

    return {
      lineItems: calculatedLineItems,
      totals: {
        netAmount: Math.round(totals.netAmount * 100) / 100,
        vatAmount: Math.round(totals.vatAmount * 100) / 100,
        grossAmount: Math.round(totals.grossAmount * 100) / 100,
        vatRate: totals.vatRate
      }
    };
  }

  /**
   * Format VAT rate as percentage
   */
  static formatVATRate(vatRate: number): string {
    return `${(vatRate * 100).toFixed(1)}%`;
  }

  /**
   * Get VAT config from DB policy (replaces old hardcoded default)
   */
  static async getNigerianVATConfig(): Promise<VATConfig> {
    const { vatRate, isExempt } = await this.getVatRate({
      serviceCategory: 'general',
    });
    return {
      vatRate: isExempt ? 0 : vatRate,
      isVATRegistered: true,
      vatInclusivePricing: true
    };
  }

  /**
   * Validate VAT number format (basic Nigerian VAT TIN validation)
   */
  static validateNigerianVATNumber(vatNumber: string): boolean {
    const vatRegex = /^\d{8}-\d{4}$/;
    return vatRegex.test(vatNumber);
  }
}
