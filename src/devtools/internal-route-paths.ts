/**
 * DEV-ONLY: Central list of all internal route paths.
 * Used by navigation integrity checker to detect dead links.
 * 
 * This list must be kept in sync with:
 * - src/portals/InternalPortal.tsx
 * - src/App.tsx (any /internal/* overrides)
 * 
 * Format: Exact paths or wildcard patterns (e.g., '/internal/recruitment/*')
 */

export const INTERNAL_ROUTE_PATHS: string[] = [
  // Root
  '/internal',
  
  // CRM & Sales
  '/internal/crm',
  '/internal/client-management',
  
  // Tenant Operations
  '/internal/tenant-operations',
  
  // Support & Feedback
  '/internal/support',
  '/internal/feedback-management',
  '/internal/feedback-tools',
  
  // Finance (with children)
  '/internal/finance',
  '/internal/finance/invoices',
  '/internal/finance/expenses',
  '/internal/finance/payments',
  '/internal/finance/reports',
  '/internal/finance/budgets',
  '/internal/finance/tax-policies',
  '/internal/finance/credit-notes',
  '/internal/finance/quotes',

  // Sales (with children)
  '/internal/sales',
  '/internal/sales/pipeline',
  '/internal/sales/invoices',
  '/internal/sales/inventory',

  // Hub Operations (with children)
  '/internal/hub-operations',
  '/internal/hub-operations/*',
  '/internal/hub-operations/today',
  '/internal/hub-operations/history',
  '/internal/hub-operations/analytics',
  '/internal/hub-operations/bulk-upload',
  '/internal/hub-operations/anomalies',
  '/internal/hub-operations/bookings',
  '/internal/hub-operations/reception',
  '/internal/hub-operations/insights',
  '/internal/hub-operations/executive-brief',
  '/internal/hub-operations/intelligence-settings',
  '/internal/hub-operations/delivery',
  '/internal/hub-operations/escalations',
  '/internal/hub-operations/product',
  
  // Recruitment (wildcard - RecruitmentHQ handles sub-routes)
  '/internal/recruitment',
  '/internal/recruitment/*',
  
  // Placement Engine
  '/internal/placement',
  
  // HR & People (People & Culture)
  '/internal/hr',
  '/internal/hr/*',
  '/internal/people',
  '/internal/people/*',
  '/internal/staff-onboarding',
  '/internal/teams',
  
  // Legal
  '/internal/legal',
  
  // Executive
  '/internal/executive',
  
  // Projects
  '/internal/projects',
  
  // Collaboration
  '/internal/collaboration',
  '/internal/collaboration/admin',
  
  // Marketing
  '/internal/marketing',
  '/internal/marketing/campaigns',
  '/internal/marketing/email',
  '/internal/marketing/analytics',
  '/internal/blog',

  // Business Intelligence & Analytics
  '/internal/bi',
  '/internal/analytics',

  // AI & Automation
  '/internal/ai-operations',
  '/internal/ai-whatsapp-assistant',
  '/internal/phase4-ai-intelligence',
  '/internal/workflows',
  
  // Monitoring & Analytics
  '/internal/monitoring',
  '/internal/analytics',
  '/internal/kiosk-monitoring',
  
  // Reception (all sub-routes)
  '/internal/reception/manage',
  '/internal/reception/badges',
  '/internal/reception/settings',
  '/internal/reception/checkin',
  '/internal/reception/queue',
  '/internal/reception/active',
  '/internal/reception/preregistrations',
  '/internal/reception/history',
  '/internal/reception/security',
  '/internal/reception/integrations',
  '/internal/reception/workflows',
  '/internal/reception/kiosk-setup',
  
  // Insights (dynamic)
  '/internal/insights/:id',
  
  // User Settings
  '/internal/profile',
  '/internal/settings',
  '/internal/subscription',
  '/internal/notifications',
  
  // Customer Migration
  '/internal/customer-migration',
  
  // Documentation System
  '/internal/documentation',
  '/internal/documentation/view/:id',
  '/internal/documentation/create',
  '/internal/documentation/manage',
  
  // VO Onboarding
  '/internal/virtual-office/onboarding',
  
  // Weekly Scorecards (Accountability OS)
  '/internal/scorecards',
  '/internal/scorecards/templates',
  '/internal/scorecards/week/:periodId',
  '/internal/scorecards/instance/:id',
  '/internal/scorecards/action-items',
];

/**
 * External routes referenced from internal navigation
 * (not dead links - intentionally point outside /internal)
 */
export const EXTERNAL_NAV_ROUTES: string[] = [
  '/insights',
  '/compliance',
  '/hq/lms',
];
