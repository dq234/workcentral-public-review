/**
 * Unified Service Entitlement Types
 * 
 * Maps to the v_unified_service_entitlements DB view.
 * Single canonical type for all service types across the platform.
 */

export type ServiceType =
  | 'virtual_office'
  | 'private_office'
  | 'private_office_canonical'
  | 'coworking'
  | 'resource_booking'
  | `business_tool_${string}`;

export type ServiceStatus = 'active' | 'inactive' | 'pending' | 'cancelled' | 'expired' | 'draft' | 'confirmed' | 'completed' | string;

export interface UnifiedServiceEntitlement {
  service_type: ServiceType;
  entitlement_id: string;
  user_id: string | null;
  status: ServiceStatus;
  activated_at: string | null;
  period_start: string | null;
  period_end: string | null;
  plan_ref_id: string | null;
  resource_id: string | null;
  customer_ref_id: string | null;
  details: Record<string, any>;
  created_at: string | null;
}

/** Grouped summary for dashboard widgets */
export interface ServiceEntitlementSummary {
  totalActive: number;
  byType: Record<ServiceType, UnifiedServiceEntitlement[]>;
  activeServices: UnifiedServiceEntitlement[];
  expiringSoon: UnifiedServiceEntitlement[]; // within 30 days
}

/** Display-friendly label mapping */
export const SERVICE_TYPE_LABELS: Record<string, string> = {
  virtual_office: 'Virtual Office',
  private_office: 'Private Office',
  private_office_canonical: 'Private Office',
  coworking: 'Coworking',
  resource_booking: 'Room Booking',
};

export function getServiceTypeLabel(type: string): string {
  if (type.startsWith('business_tool_')) {
    return type.replace('business_tool_', '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }
  return SERVICE_TYPE_LABELS[type] ?? type;
}
