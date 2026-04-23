/**
 * Realtime Event Map
 * 
 * Canonical mapping of business events to their realtime propagation targets.
 * Used by useCrossPortalSync to determine what to invalidate.
 */

export interface RealtimeEventDefinition {
  table: string;
  queryKeysToInvalidate: string[];
  toastLabel?: Record<string, string>;
  affectedPortals: ('client' | 'internal' | 'admin' | 'super-admin')[];
}

/**
 * Master event map — every business-critical table and its downstream effects.
 */
export const REALTIME_EVENT_MAP: Record<string, RealtimeEventDefinition> = {
  room_bookings: {
    table: 'room_bookings',
    queryKeysToInvalidate: [
      'user-room-bookings', 'room-bookings', 'analytics-bookings-drilldown',
      'hub-ops-bookings', 'workspace-bookings', 'booking-form-fields',
    ],
    toastLabel: { INSERT: 'New booking', UPDATE: 'Booking updated', DELETE: 'Booking cancelled' },
    affectedPortals: ['client', 'internal', 'admin'],
  },
  coworking_bookings: {
    table: 'coworking_bookings',
    queryKeysToInvalidate: [
      'user-coworking-bookings', 'coworking-bookings', 'hub-ops-bookings',
    ],
    toastLabel: { INSERT: 'Coworking booking created' },
    affectedPortals: ['client', 'internal'],
  },
  invoices: {
    table: 'invoices',
    queryKeysToInvalidate: [
      'invoices', 'advanced-invoices', 'canonical-invoices',
      'finance-summary', 'hub-ops-invoices',
    ],
    toastLabel: { INSERT: 'Invoice issued', UPDATE: 'Invoice updated' },
    affectedPortals: ['client', 'internal', 'admin'],
  },
  billing_invoices: {
    table: 'billing_invoices',
    queryKeysToInvalidate: [
      'billing-invoices', 'canonical-invoices', 'finance-summary', 'saas-invoices',
    ],
    affectedPortals: ['client', 'internal', 'admin', 'super-admin'],
  },
  payment_transactions: {
    table: 'payment_transactions',
    queryKeysToInvalidate: [
      'payments', 'payment-transactions', 'finance-summary', 'revenue-analytics',
    ],
    toastLabel: { INSERT: 'Payment received', UPDATE: 'Payment updated' },
    affectedPortals: ['client', 'internal', 'admin'],
  },
  reception_visitors: {
    table: 'reception_visitors',
    queryKeysToInvalidate: [
      'reception_data', 'reception-visitors', 'visitor-arrivals',
      'enhanced_reception_metrics', 'reception_badges',
    ],
    toastLabel: { INSERT: 'Visitor checked in' },
    affectedPortals: ['internal'],
  },
  canonical_visitor_visits: {
    table: 'canonical_visitor_visits',
    queryKeysToInvalidate: [
      'canonical-visits', 'visitor-arrivals', 'reception_data', 'returning-visitor',
    ],
    affectedPortals: ['internal'],
  },
  notifications: {
    table: 'notifications',
    queryKeysToInvalidate: ['notifications', 'unread-notifications'],
    affectedPortals: ['client', 'internal', 'admin', 'super-admin'],
  },
  user_roles: {
    table: 'user_roles',
    queryKeysToInvalidate: ['user-roles', 'staff-entitlements', 'role-access'],
    toastLabel: { UPDATE: 'Role updated' },
    affectedPortals: ['internal', 'admin', 'super-admin'],
  },
  helpdesk_tickets: {
    table: 'helpdesk_tickets',
    queryKeysToInvalidate: ['helpdesk-tickets', 'support-tickets', 'ticket-counts'],
    toastLabel: { INSERT: 'New ticket', UPDATE: 'Ticket updated' },
    affectedPortals: ['client', 'internal'],
  },
  enrollments: {
    table: 'enrollments',
    queryKeysToInvalidate: ['enrollments', 'course-enrollments', 'learning-progress'],
    toastLabel: { INSERT: 'New enrollment', UPDATE: 'Enrollment updated' },
    affectedPortals: ['client', 'internal'],
  },
};

/**
 * Get all tables that should be subscribed to for a given portal.
 */
export function getTablesForPortal(portal: string): string[] {
  return Object.values(REALTIME_EVENT_MAP)
    .filter(def => def.affectedPortals.includes(portal as any))
    .map(def => def.table);
}

/**
 * Get all query keys to invalidate for a table event.
 */
export function getInvalidationKeys(table: string): string[] {
  return REALTIME_EVENT_MAP[table]?.queryKeysToInvalidate || [];
}
