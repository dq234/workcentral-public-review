/**
 * Tool Entitlement Map — Canonical mapping between tool IDs and service entitlement keys.
 *
 * Every tool under /app/tools/** must resolve to exactly one service key
 * defined in SERVICE_REGISTRY (src/lib/services/serviceRegistry.ts).
 *
 * This map is consumed by useToolPermissions() to derive access from
 * the unified entitlement spine (v_unified_service_entitlements).
 */

export type ToolId =
  | 'accounting'
  | 'analytics'
  | 'attendance'
  | 'business-operations'
  | 'client-management'
  | 'client-intelligence'
  | 'crm'
  | 'email'
  | 'files'
  | 'hr'
  | 'marketing'
  | 'salesforce'
  | 'support'
  | 'website';

export type ServiceKey =
  | 'business-tools'
  | 'meeting-rooms'
  | 'training-rooms'
  | 'coworking'
  | 'private-office'
  | 'virtual-office';

/**
 * Maps each tool ID to its parent service key in the SERVICE_REGISTRY.
 * All digital tools map to "business-tools" — the single top-level digital service.
 */
export const TOOL_ENTITLEMENT_MAP: Record<string, ServiceKey> = {
  // ── Digital tools (all map to business-tools) ──
  accounting: 'business-tools',
  analytics: 'business-tools',
  attendance: 'business-tools',
  'business-operations': 'business-tools',
  'client-management': 'business-tools',
  'client-intelligence': 'business-tools',
  crm: 'business-tools',
  email: 'business-tools',
  files: 'business-tools',
  hr: 'business-tools',
  marketing: 'business-tools',
  salesforce: 'business-tools',
  support: 'business-tools',
  website: 'business-tools',

  // ── Workspace services (1:1 mapping) ──
  'meeting-rooms': 'meeting-rooms',
  'training-rooms': 'training-rooms',
  coworking: 'coworking',
  'private-office': 'private-office',
  'virtual-office': 'virtual-office',
};

/**
 * Resolve the service entitlement key for a given tool ID.
 * Returns null if the tool has no known entitlement mapping.
 */
export function resolveEntitlementKey(toolId: string): ServiceKey | null {
  // Normalize: lowercase, trim, convert underscores to hyphens
  const normalized = toolId.toLowerCase().trim().replace(/_/g, '-');
  return TOOL_ENTITLEMENT_MAP[normalized] ?? null;
}

/**
 * Maps service_type values from v_unified_service_entitlements
 * to SERVICE_REGISTRY keys. The DB view uses underscores;
 * the registry uses hyphens.
 */
export const ENTITLEMENT_SERVICE_TYPE_MAP: Record<string, ServiceKey> = {
  virtual_office: 'virtual-office',
  private_office: 'private-office',
  private_office_canonical: 'private-office',
  coworking: 'coworking',
  resource_booking: 'meeting-rooms', // resource bookings cover meeting/training rooms
  business_tools: 'business-tools',
};

/**
 * Check if a service_type from the entitlement view matches a registry service key.
 */
export function entitlementMatchesService(
  serviceType: string,
  registryKey: ServiceKey
): boolean {
  // Direct match (with normalization)
  const normalized = serviceType.toLowerCase().trim().replace(/-/g, '_');
  const mapped = ENTITLEMENT_SERVICE_TYPE_MAP[normalized];
  if (mapped === registryKey) return true;

  // business_tool_* prefix matches business-tools
  if (normalized.startsWith('business_tool_') && registryKey === 'business-tools') {
    return true;
  }

  return false;
}
