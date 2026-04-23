/**
 * Money formatting utilities — SSOT for Naira display.
 * Amounts in DB are stored as numeric (major units).
 * Use formatNgn for display.
 */

export const formatNgn = (amount: number | undefined | null): string => {
  if (amount == null || isNaN(amount)) return '₦0';
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Format from minor units (kobo) to display string.
 * Use when amount is stored in kobo (e.g., from Paystack).
 */
export const formatNgnFromMinor = (amountMinor: number | bigint | undefined | null): string => {
  if (amountMinor == null) return '₦0';
  const major = Number(amountMinor) / 100;
  return formatNgn(major);
};
