/**
 * Public Engagement Configuration
 * All feature flags and configuration for the engagement layer
 */

// Feature Flags - controlled via env vars
export const ENGAGEMENT_CONFIG = {
  // Master toggle for all engagement features
  enabled: import.meta.env.VITE_PUBLIC_ENGAGEMENT_ENABLED !== 'false',
  
  // WhatsApp configuration
  whatsapp: {
    enabled: true, // Always enabled as fallback
    phoneNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '2347043303377',
    prefillTemplate: import.meta.env.VITE_WHATSAPP_PREFILL_TEMPLATE || 
      'Hi WorkCentral! I\'m interested in your workspace solutions. Source: {utm_source} | Campaign: {utm_campaign} | Page: {current_url}',
  },
  
  // SalesIQ configuration
  salesiq: {
    enabled: import.meta.env.VITE_SALESIQ_ENABLED !== 'false',
    widgetCode: import.meta.env.VITE_SALESIQ_WIDGET_CODE || 'siqb89bed37224d812d74728ac7ee7af8a41405e7a0d46f2303a8c30af6eaee13d2',
  },
  
  // PageSense configuration
  pagesense: {
    enabled: import.meta.env.VITE_PAGESENSE_ENABLED === 'true',
    scriptSrc: import.meta.env.VITE_PAGESENSE_SCRIPT_SRC || '',
  },
  
  // Lead capture configuration
  leadCapture: {
    enabled: true,
    syncToDatabase: true,
  },
} as const;

// Paths where engagement launcher should NOT appear
export const ENGAGEMENT_EXCLUDED_PATHS = [
  '/dashboard',
  '/admin',
  '/settings',
  '/auth',
  '/login',
  '/signup',
  '/onboarding',
  '/app',
  '/workspace',
  '/internal',
  '/kiosk',
];

// Check if current path should show engagement launcher
export const shouldShowEngagement = (pathname: string): boolean => {
  if (!ENGAGEMENT_CONFIG.enabled) return false;
  return !ENGAGEMENT_EXCLUDED_PATHS.some(path => pathname.startsWith(path));
};
