/**
 * Runtime SalesIQ Configuration Validator
 * Validates Zoho SalesIQ integration health at app startup.
 * Non-blocking — logs warnings for misconfigurations.
 */

import { ENGAGEMENT_CONFIG, shouldShowEngagement } from '@/config/engagement';

export interface SalesIQValidationResult {
  isValid: boolean;
  checks: SalesIQCheck[];
  summary: string;
}

interface SalesIQCheck {
  name: string;
  status: 'pass' | 'warn' | 'fail';
  message: string;
}

/**
 * Validates the SalesIQ configuration at runtime.
 * Call once on app init (e.g., in RootLayoutWrapper or App.tsx).
 */
export function validateSalesIQConfig(): SalesIQValidationResult {
  const checks: SalesIQCheck[] = [];

  // C1 — Engagement master toggle
  checks.push({
    name: 'C1:master-toggle',
    status: ENGAGEMENT_CONFIG.enabled ? 'pass' : 'warn',
    message: ENGAGEMENT_CONFIG.enabled
      ? 'Engagement layer enabled.'
      : 'Engagement layer disabled via VITE_PUBLIC_ENGAGEMENT_ENABLED.',
  });

  // C2 — SalesIQ toggle
  checks.push({
    name: 'C2:salesiq-toggle',
    status: ENGAGEMENT_CONFIG.salesiq.enabled ? 'pass' : 'warn',
    message: ENGAGEMENT_CONFIG.salesiq.enabled
      ? 'SalesIQ enabled.'
      : 'SalesIQ disabled via VITE_SALESIQ_ENABLED.',
  });

  // C3 — Widget code format
  const widgetCode = ENGAGEMENT_CONFIG.salesiq.widgetCode;
  const widgetCodeValid = /^siq[a-f0-9]{40,}$/.test(widgetCode);
  checks.push({
    name: 'C3:widget-code-format',
    status: widgetCodeValid ? 'pass' : 'fail',
    message: widgetCodeValid
      ? `Widget code valid: ${widgetCode.slice(0, 12)}...`
      : `Invalid widget code format: "${widgetCode}". Expected siq[hex40+].`,
  });

  // C4 — Widget code not empty
  checks.push({
    name: 'C4:widget-code-present',
    status: widgetCode.length > 0 ? 'pass' : 'fail',
    message: widgetCode.length > 0
      ? 'Widget code configured.'
      : 'Widget code is empty — SalesIQ will not load.',
  });

  // C5 — WhatsApp fallback phone
  const phone = ENGAGEMENT_CONFIG.whatsapp.phoneNumber;
  const phoneValid = /^\d{10,15}$/.test(phone);
  checks.push({
    name: 'C5:whatsapp-fallback',
    status: phoneValid ? 'pass' : 'warn',
    message: phoneValid
      ? `WhatsApp fallback phone: ${phone}`
      : `WhatsApp phone format suspect: "${phone}" — may not resolve on wa.me.`,
  });

  // C6 — Excluded paths include critical internal routes
  const criticalPaths = ['/dashboard', '/app/admin', '/auth', '/app'];
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
  const shouldShow = shouldShowEngagement(currentPath);
  const internalPathExcluded = criticalPaths.every((p) => !shouldShowEngagement(p));
  checks.push({
    name: 'C6:path-exclusion',
    status: internalPathExcluded ? 'pass' : 'fail',
    message: internalPathExcluded
      ? 'All critical internal paths excluded from engagement.'
      : 'Some internal paths NOT excluded — SalesIQ may load on dashboard/admin.',
  });

  // C7 — Current page engagement status
  checks.push({
    name: 'C7:current-page',
    status: 'pass',
    message: `Current path "${currentPath}" engagement: ${shouldShow ? 'ACTIVE' : 'EXCLUDED'}.`,
  });

  // C8 — Browser environment sanity
  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
  checks.push({
    name: 'C8:browser-env',
    status: isBrowser ? 'pass' : 'warn',
    message: isBrowser
      ? 'Browser environment detected.'
      : 'Non-browser environment — SalesIQ script injection will be skipped.',
  });

  // C9 — Zoho script not already loaded (duplicate detection)
  const zohoAlreadyLoaded = isBrowser && !!(window as any).$zoho?.salesiq;
  const zsiqScriptExists = isBrowser && !!document.getElementById('zsiqscript');
  checks.push({
    name: 'C9:duplicate-detection',
    status: zohoAlreadyLoaded && !zsiqScriptExists ? 'warn' : 'pass',
    message: zohoAlreadyLoaded
      ? `Zoho SalesIQ already in window (script tag: ${zsiqScriptExists ? 'present' : 'missing'}).`
      : 'Zoho SalesIQ not yet loaded — clean state.',
  });

  // C10 — PageSense configuration (optional)
  checks.push({
    name: 'C10:pagesense',
    status: ENGAGEMENT_CONFIG.pagesense.enabled ? 'pass' : 'pass',
    message: ENGAGEMENT_CONFIG.pagesense.enabled
      ? `PageSense enabled: ${ENGAGEMENT_CONFIG.pagesense.scriptSrc.slice(0, 40)}...`
      : 'PageSense disabled (optional).',
  });

  // Compute result
  const failCount = checks.filter((c) => c.status === 'fail').length;
  const warnCount = checks.filter((c) => c.status === 'warn').length;

  return {
    isValid: failCount === 0,
    checks,
    summary: failCount > 0
      ? `❌ SalesIQ config invalid: ${failCount} failure(s), ${warnCount} warning(s).`
      : warnCount > 0
        ? `⚠️ SalesIQ config valid with ${warnCount} warning(s).`
        : `✅ SalesIQ config fully valid — all ${checks.length} checks passed.`,
  };
}

/**
 * Run validation and log results. Call in DEV or on admin pages.
 */
export function runSalesIQValidation(): SalesIQValidationResult {
  const result = validateSalesIQConfig();

  if (import.meta.env.DEV) {
    console.group(`[SalesIQ Validator] ${result.summary}`);
    for (const check of result.checks) {
      const icon = check.status === 'pass' ? '✅' : check.status === 'warn' ? '⚠️' : '❌';
      console.log(`${icon} ${check.name}: ${check.message}`);
    }
    console.groupEnd();
  }

  return result;
}
