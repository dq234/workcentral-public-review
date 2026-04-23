/**
 * Access Control Types
 * 
 * Types for the access provisioning system:
 * - Access passes (bookings, leases, subscriptions)
 * - Provider integrations (Kisi, Salto, Brivo)
 */

// ============================================
// ACCESS PASSES
// ============================================

export type AccessPassStatus = 
  | 'pending' 
  | 'provisioning' 
  | 'active' 
  | 'revoked' 
  | 'expired' 
  | 'failed';

export type AccessProvider = 
  | 'kisi' 
  | 'salto' 
  | 'brivo' 
  | 'hid' 
  | 'manual';

export type AccessType = 
  | 'meeting_room' 
  | 'tenant' 
  | 'coworking' 
  | 'visitor' 
  | 'event';

export interface AccessPass {
  id: string;
  workspace_id: string | null;
  user_id: string | null;
  booking_id: string | null;
  lease_id: string | null;
  subscription_id: string | null;
  provider: AccessProvider;
  external_id: string | null;
  access_type: AccessType;
  location_id: string | null;
  resource_id: string | null;
  valid_from: string | null;
  valid_to: string | null;
  access_code: string | null;
  status: AccessPassStatus;
  provision_attempts: number;
  last_provision_error: string | null;
  payload: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface CreateAccessPassParams {
  workspaceId?: string;
  userId?: string;
  bookingId?: string;
  leaseId?: string;
  subscriptionId?: string;
  provider?: AccessProvider;
  accessType: AccessType;
  locationId?: string;
  resourceId?: string;
  validFrom?: Date;
  validTo?: Date;
  payload?: Record<string, any>;
}

export interface AccessPassWithDetails extends AccessPass {
  user?: {
    id: string;
    email: string;
    full_name: string;
  };
  booking?: {
    id: string;
    booking_reference: string;
    service_name: string;
    start_date: string;
    start_time: string;
    end_time: string;
  };
  lease?: {
    id: string;
    suite_name: string;
    tenant_name: string;
    start_date: string;
    end_date: string;
  };
  location?: {
    id: string;
    name: string;
    address: string;
  };
}

// ============================================
// PROVIDER CONFIGURATION
// ============================================

export interface AccessProviderConfig {
  provider: AccessProvider;
  isConfigured: boolean;
  apiKeySet: boolean;
  lastSyncAt: string | null;
  supportedLocations: string[];
}

export interface ProvisionResult {
  success: boolean;
  externalId?: string;
  accessCode?: string;
  error?: string;
}

// ============================================
// ACCESS LOGS / AUDIT
// ============================================

export interface AccessLog {
  id: string;
  access_pass_id: string;
  action: 'entry' | 'exit' | 'denied';
  location_id: string;
  resource_id: string | null;
  timestamp: string;
  method: 'qr_code' | 'pin' | 'mobile' | 'card' | 'manual';
  metadata: Record<string, any>;
}

// ============================================
// ADMIN VIEWS
// ============================================

export interface AccessPassStats {
  total_passes: number;
  active_passes: number;
  pending_passes: number;
  failed_passes: number;
  passes_by_type: Record<AccessType, number>;
  passes_by_provider: Record<AccessProvider, number>;
}
