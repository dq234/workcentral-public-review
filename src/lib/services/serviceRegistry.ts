/**
 * Service Registry — Canonical registry of all platform services.
 * 
 * Maps service keys to their capabilities, entitlement requirements,
 * and cross-sell relationships. Used by entitlement guards, 
 * service discovery, and the AI cross-sell engine.
 */

export interface ServiceDefinition {
  key: string;
  label: string;
  category: 'workspace' | 'digital' | 'subscription' | 'professional';
  entitlementType: 'booking' | 'lease' | 'subscription' | 'credit' | 'access';
  requiresPayment: boolean;
  requiresApproval: boolean;
  crossSellRelated: string[];
  portalRoute: string;
  adminRoute: string;
  isActive: boolean;
}

export const SERVICE_REGISTRY: Record<string, ServiceDefinition> = {
  'meeting-rooms': {
    key: 'meeting-rooms',
    label: 'Meeting Rooms',
    category: 'workspace',
    entitlementType: 'booking',
    requiresPayment: true,
    requiresApproval: false,
    crossSellRelated: ['training-rooms', 'coworking', 'virtual-office'],
    portalRoute: '/app/services/meeting-rooms',
    adminRoute: '/internal/hub-operations/bookings',
    isActive: true,
  },
  'training-rooms': {
    key: 'training-rooms',
    label: 'Training Rooms',
    category: 'workspace',
    entitlementType: 'booking',
    requiresPayment: true,
    requiresApproval: false,
    crossSellRelated: ['meeting-rooms', 'coworking'],
    portalRoute: '/app/services/training-rooms',
    adminRoute: '/internal/hub-operations/bookings',
    isActive: true,
  },
  'coworking': {
    key: 'coworking',
    label: 'Coworking',
    category: 'workspace',
    entitlementType: 'credit',
    requiresPayment: true,
    requiresApproval: false,
    crossSellRelated: ['meeting-rooms', 'virtual-office', 'private-office'],
    portalRoute: '/app/services/coworking',
    adminRoute: '/internal/hub-operations/bookings',
    isActive: true,
  },
  'private-office': {
    key: 'private-office',
    label: 'Private Office',
    category: 'workspace',
    entitlementType: 'lease',
    requiresPayment: true,
    requiresApproval: true,
    crossSellRelated: ['meeting-rooms', 'virtual-office', 'coworking'],
    portalRoute: '/app/services/private-office',
    adminRoute: '/internal/hub-operations/leases',
    isActive: true,
  },
  'virtual-office': {
    key: 'virtual-office',
    label: 'Virtual Office',
    category: 'subscription',
    entitlementType: 'subscription',
    requiresPayment: true,
    requiresApproval: false,
    crossSellRelated: ['meeting-rooms', 'private-office', 'business-tools'],
    portalRoute: '/app/subscriptions',
    adminRoute: '/internal/finance/subscriptions',
    isActive: true,
  },
  'business-tools': {
    key: 'business-tools',
    label: 'Business Tools',
    category: 'digital',
    entitlementType: 'access',
    requiresPayment: false,
    requiresApproval: false,
    crossSellRelated: ['virtual-office', 'coworking'],
    portalRoute: '/app/tools',
    adminRoute: '/internal/services',
    isActive: true,
  },
};

/**
 * Get a service definition by key, or null if not found.
 */
export function getService(key: string): ServiceDefinition | null {
  return SERVICE_REGISTRY[key] || null;
}

/**
 * Get all active services.
 */
export function getActiveServices(): ServiceDefinition[] {
  return Object.values(SERVICE_REGISTRY).filter(s => s.isActive);
}

/**
 * Get cross-sell candidates for a given service.
 */
export function getCrossSellCandidates(serviceKey: string): ServiceDefinition[] {
  const service = SERVICE_REGISTRY[serviceKey];
  if (!service) return [];
  return service.crossSellRelated
    .map(k => SERVICE_REGISTRY[k])
    .filter((s): s is ServiceDefinition => !!s && s.isActive);
}
