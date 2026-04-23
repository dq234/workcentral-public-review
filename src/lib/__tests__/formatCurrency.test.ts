import { describe, it, expect } from 'vitest';

/**
 * Verifies that:
 * 1. `formatCurrency` is a real, importable export from `@/lib/utils`
 * 2. It formats amounts in ₦ NGN correctly
 * 3. It handles edge-cases (0, negatives, compact mode)
 * 4. A missing export scenario is handled gracefully (dynamic import)
 */

describe('formatCurrency — static import', () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  let formatCurrency: typeof import('@/lib/utils').formatCurrency;

  beforeAll(async () => {
    const mod = await import('@/lib/utils');
    formatCurrency = mod.formatCurrency;
  });

  it('should be exported as a function', () => {
    expect(typeof formatCurrency).toBe('function');
  });

  it('formats a positive integer in NGN', () => {
    const result = formatCurrency(5000);
    expect(result).toContain('5,000');
    // Should contain the Naira sign (₦) or NGN identifier
    expect(result).toMatch(/₦|NGN/);
  });

  it('formats zero gracefully', () => {
    const result = formatCurrency(0);
    expect(result).toMatch(/₦|NGN/);
    expect(result).toContain('0');
  });

  it('formats negative amounts', () => {
    const result = formatCurrency(-1500);
    expect(result).toContain('1,500');
  });

  it('compact mode abbreviates large numbers', () => {
    const result = formatCurrency(1_500_000, true);
    // Compact should shorten, e.g. "₦1.5M" or "₦2M"
    expect(result.length).toBeLessThan(formatCurrency(1_500_000).length);
  });
});

describe('formatCurrency — missing export resilience', () => {
  it('dynamic import resolves the export without throwing', async () => {
    const mod = await import('@/lib/utils');
    // Simulate checking for the export at runtime
    const fn = (mod as Record<string, unknown>)['formatCurrency'];
    expect(fn).toBeDefined();
    expect(typeof fn).toBe('function');
  });

  it('falls back gracefully when export key is absent', async () => {
    const mod = await import('@/lib/utils');
    const fake = (mod as Record<string, unknown>)['formatCurrencyXYZ'];
    // Should be undefined, not throw
    expect(fake).toBeUndefined();
  });
});
