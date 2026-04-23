/**
 * Hub Operations Route Constants — Single Source of Truth
 * 
 * All hub-operations routes are defined here and consumed by:
 * - InternalPortal.tsx (router)
 * - internal-portal.ts (sidebar navigation)
 * - internal-route-paths.ts (dev integrity check)
 */

export const HUB_OPS_BASE = '/internal/hub-operations';

export const HUB_OPS_ROUTES = {
  DASHBOARD: HUB_OPS_BASE,
  TODAY: `${HUB_OPS_BASE}/today`,
  HISTORY: `${HUB_OPS_BASE}/history`,
  ANALYTICS: `${HUB_OPS_BASE}/analytics`,
  ANOMALIES: `${HUB_OPS_BASE}/anomalies`,
  BOOKINGS: `${HUB_OPS_BASE}/bookings`,
  BULK_UPLOAD: `${HUB_OPS_BASE}/bulk-upload`,
  RECEPTION: `${HUB_OPS_BASE}/reception`,
  INSIGHTS: `${HUB_OPS_BASE}/insights`,
  EXECUTIVE_BRIEF: `${HUB_OPS_BASE}/executive-brief`,
  INTELLIGENCE_SETTINGS: `${HUB_OPS_BASE}/intelligence-settings`,
  DELIVERY: `${HUB_OPS_BASE}/delivery`,
  ESCALATIONS: `${HUB_OPS_BASE}/escalations`,
  PRODUCT: `${HUB_OPS_BASE}/product`,
} as const;

/** Relative paths for nested Route definitions */
export const HUB_OPS_RELATIVE = {
  TODAY: 'today',
  HISTORY: 'history',
  ANALYTICS: 'analytics',
  ANOMALIES: 'anomalies',
  BOOKINGS: 'bookings',
  BULK_UPLOAD: 'bulk-upload',
  RECEPTION: 'reception',
  INSIGHTS: 'insights',
  EXECUTIVE_BRIEF: 'executive-brief',
  INTELLIGENCE_SETTINGS: 'intelligence-settings',
  DELIVERY: 'delivery',
  ESCALATIONS: 'escalations',
  PRODUCT: 'product',
} as const;

/** Required roles for hub operations access */
export const HUB_OPS_ROLES = ['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'executive'] as const;
export const HUB_OPS_ADMIN_ROLES = ['super_admin', 'operations_team', 'manager', 'executive'] as const;

/** Route manifest for validation */
export interface HubOpsRouteEntry {
  label: string;
  path: string;
  routeKey: string;
  featureFlag: string | null;
  expectedComponent: string;
  requiredPermissions: readonly string[];
  requiredDataDeps: string[];
}

export const HUB_OPS_MANIFEST: HubOpsRouteEntry[] = [
  {
    label: 'Dashboard',
    path: HUB_OPS_ROUTES.DASHBOARD,
    routeKey: 'hub-ops-dashboard',
    featureFlag: null,
    expectedComponent: 'src/pages/internal/operations/HubOperationsDashboardPage.tsx',
    requiredPermissions: HUB_OPS_ROLES,
    requiredDataDeps: ['hub_daily_operations', 'hub_operations_anomalies', 'workspace_locations'],
  },
  {
    label: 'Hub Live Control',
    path: HUB_OPS_ROUTES.TODAY,
    routeKey: 'hub-ops-today',
    featureFlag: null,
    expectedComponent: 'src/pages/internal/operations/HubOperationsTodayPage.tsx',
    requiredPermissions: HUB_OPS_ROLES,
    requiredDataDeps: ['hub_daily_operations', 'hub_power_events', 'workspace_locations'],
  },
  {
    label: 'History',
    path: HUB_OPS_ROUTES.HISTORY,
    routeKey: 'hub-ops-history',
    featureFlag: null,
    expectedComponent: 'src/pages/internal/operations/HubOperationsHistoryPage.tsx',
    requiredPermissions: HUB_OPS_ADMIN_ROLES,
    requiredDataDeps: ['hub_daily_operations', 'workspace_locations'],
  },
  {
    label: 'Analytics',
    path: HUB_OPS_ROUTES.ANALYTICS,
    routeKey: 'hub-ops-analytics',
    featureFlag: null,
    expectedComponent: 'src/pages/internal/operations/HubOperationsAnalyticsPage.tsx',
    requiredPermissions: HUB_OPS_ADMIN_ROLES,
    requiredDataDeps: ['hub_daily_operations', 'workspace_locations'],
  },
  {
    label: 'Anomalies',
    path: HUB_OPS_ROUTES.ANOMALIES,
    routeKey: 'hub-ops-anomalies',
    featureFlag: null,
    expectedComponent: 'src/pages/internal/operations/HubOperationsAnomaliesPage.tsx',
    requiredPermissions: HUB_OPS_ADMIN_ROLES,
    requiredDataDeps: ['hub_operations_anomalies', 'workspace_locations'],
  },
  {
    label: 'Bookings',
    path: HUB_OPS_ROUTES.BOOKINGS,
    routeKey: 'hub-ops-bookings',
    featureFlag: null,
    expectedComponent: 'src/pages/internal/operations/HubOperationsBookingsPage.tsx',
    requiredPermissions: [...HUB_OPS_ADMIN_ROLES, 'staff', 'admin'],
    requiredDataDeps: ['resource_bookings', 'workspace_resources'],
  },
  {
    label: 'Bulk Upload',
    path: HUB_OPS_ROUTES.BULK_UPLOAD,
    routeKey: 'hub-ops-bulk-upload',
    featureFlag: null,
    expectedComponent: 'src/pages/internal/operations/HubOperationsBulkUploadPage.tsx',
    requiredPermissions: HUB_OPS_ADMIN_ROLES,
    requiredDataDeps: ['hub_daily_operations'],
  },
  {
    label: 'Insights & Reports',
    path: HUB_OPS_ROUTES.INSIGHTS,
    routeKey: 'hub-ops-insights',
    featureFlag: null,
    expectedComponent: 'src/pages/internal/operations/HubOperationsInsightsPage.tsx',
    requiredPermissions: HUB_OPS_ADMIN_ROLES,
    requiredDataDeps: ['hub_ops_insights_daily', 'hub_ops_executive_briefs'],
  },
  {
    label: 'Reception & Visitors',
    path: HUB_OPS_ROUTES.RECEPTION,
    routeKey: 'hub-ops-reception',
    featureFlag: null,
    expectedComponent: 'src/pages/internal/reception/ReceptionLiveDashboard.tsx',
    requiredPermissions: [...HUB_OPS_ROLES, 'support_team', 'reception_team'],
    requiredDataDeps: ['visitor_visitors', 'visitor_preregistrations'],
  },
];
