/**
 * Cross-Portal Realtime Sync Hook
 * 
 * Subscribes to Supabase Realtime postgres_changes on critical business tables
 * and auto-invalidates TanStack Query caches so all portals stay in sync.
 * 
 * Tables monitored:
 * - room_bookings / coworking_bookings → booking queries
 * - invoices / billing_invoices → invoice & finance queries
 * - payment_transactions → payment queries
 * - reception_visitors / canonical_visitor_visits → visitor/reception queries
 * - booking_audit_log → booking status queries
 * - notifications → notification queries
 */
import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

/**
 * Table → query key invalidation mapping.
 * When a row changes in any of these tables, the listed query key prefixes are invalidated.
 */
const TABLE_INVALIDATION_MAP: Record<string, string[]> = {
  // Bookings
  room_bookings: [
    'user-room-bookings',
    'room-bookings',
    'analytics-bookings-drilldown',
    'booking-form-fields',
    'hub-ops-bookings',
    'workspace-bookings',
  ],
  coworking_bookings: [
    'user-coworking-bookings',
    'coworking-bookings',
    'analytics-bookings-drilldown',
    'hub-ops-bookings',
    'workspace-bookings',
  ],
  booking_audit_log: [
    'room-bookings',
    'coworking-bookings',
    'booking-audit-log',
    'hub-ops-bookings',
  ],

  // Invoices & Finance
  invoices: [
    'invoices',
    'advanced-invoices',
    'canonical-invoices',
    'finance-summary',
    'hub-ops-invoices',
  ],
  billing_invoices: [
    'billing-invoices',
    'canonical-invoices',
    'finance-summary',
    'saas-invoices',
  ],
  payment_transactions: [
    'payments',
    'payment-transactions',
    'finance-summary',
    'revenue-analytics',
  ],

  // Reception & Visitors
  reception_visitors: [
    'reception_data',
    'reception-visitors',
    'visitor-arrivals',
    'reception_reports',
    'enhanced_reception_metrics',
    'reception_badges',
  ],
  canonical_visitor_visits: [
    'canonical-visits',
    'visitor-arrivals',
    'reception_data',
    'returning-visitor',
    'visitor-count',
  ],

  // Notifications (already in publication)
  notifications: [
    'notifications',
    'unread-notifications',
  ],
};

/** User-facing toast labels for key events */
const EVENT_LABELS: Record<string, Record<string, string>> = {
  room_bookings: {
    INSERT: 'New booking created',
    UPDATE: 'Booking updated',
    DELETE: 'Booking cancelled',
  },
  invoices: {
    INSERT: 'New invoice issued',
    UPDATE: 'Invoice updated',
  },
  payment_transactions: {
    INSERT: 'Payment received',
    UPDATE: 'Payment status updated',
  },
  reception_visitors: {
    INSERT: 'New visitor checked in',
    UPDATE: 'Visitor status updated',
  },
};

interface UseCrossPortalSyncOptions {
  /** Show toast notifications for changes (default: true for ops/admin, false for client) */
  showToasts?: boolean;
  /** Only subscribe to specific table groups */
  tables?: ('bookings' | 'finance' | 'visitors' | 'notifications')[];
  /** Workspace ID filter - only receive events for this workspace */
  workspaceId?: string;
}

const TABLE_GROUPS: Record<string, string[]> = {
  bookings: ['room_bookings', 'coworking_bookings', 'booking_audit_log'],
  finance: ['invoices', 'billing_invoices', 'payment_transactions'],
  visitors: ['reception_visitors', 'canonical_visitor_visits'],
  notifications: ['notifications'],
};

export function useCrossPortalSync(options: UseCrossPortalSyncOptions = {}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const channelsRef = useRef<ReturnType<typeof supabase.channel>[]>([]);
  const { showToasts = false, tables, workspaceId } = options;

  useEffect(() => {
    if (!user) return;

    // Determine which tables to subscribe to
    let targetTables: string[];
    if (tables && tables.length > 0) {
      targetTables = tables.flatMap(group => TABLE_GROUPS[group] || []);
    } else {
      targetTables = Object.keys(TABLE_INVALIDATION_MAP);
    }

    // Create a single channel with all subscriptions for efficiency
    const channel = supabase.channel('cross-portal-sync', {
      config: { broadcast: { self: true } },
    });

    targetTables.forEach((table) => {
      const filterConfig: any = {
        event: '*',
        schema: 'public',
        table,
      };

      // Add workspace filter if provided and the table has workspace_id
      if (workspaceId) {
        filterConfig.filter = `workspace_id=eq.${workspaceId}`;
      }

      channel.on('postgres_changes', filterConfig, (payload) => {
        const queryKeys = TABLE_INVALIDATION_MAP[table];
        if (!queryKeys) return;

        // Batch invalidate all related query keys
        queryKeys.forEach((key) => {
          queryClient.invalidateQueries({ queryKey: [key] });
        });

        // Optional toast for significant events
        if (showToasts && payload.eventType !== 'DELETE') {
          const label = EVENT_LABELS[table]?.[payload.eventType];
          if (label) {
            toast.info(label, { duration: 3000 });
          }
        }

        // Dispatch custom event for any component-level listeners
        window.dispatchEvent(
          new CustomEvent('cross-portal-change', {
            detail: {
              table,
              eventType: payload.eventType,
              record: payload.new,
              oldRecord: payload.old,
            },
          })
        );
      });
    });

    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        console.log('[CrossPortalSync] Connected to realtime channels');
      } else if (status === 'CHANNEL_ERROR') {
        console.warn('[CrossPortalSync] Channel error, will retry');
      }
    });

    channelsRef.current = [channel];

    return () => {
      channelsRef.current.forEach((ch) => supabase.removeChannel(ch));
      channelsRef.current = [];
    };
  }, [user?.id, workspaceId, showToasts, queryClient, tables?.join(',')]);
}

export default useCrossPortalSync;
