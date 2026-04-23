/**
 * Portal Sync Invalidation
 * 
 * Utility for triggering cross-portal cache invalidation
 * based on the realtime event map.
 */

import { QueryClient } from '@tanstack/react-query';
import { getInvalidationKeys, REALTIME_EVENT_MAP } from './realtimeEventMap';

/**
 * Invalidate all query keys associated with a table change.
 */
export function invalidateForTableChange(
  queryClient: QueryClient,
  table: string,
  eventType: string
): void {
  const keys = getInvalidationKeys(table);
  for (const key of keys) {
    queryClient.invalidateQueries({ queryKey: [key] });
  }
}

/**
 * Invalidate all query keys for a given portal context.
 * Used when switching portals to ensure fresh data.
 */
export function invalidatePortalContext(
  queryClient: QueryClient,
  portal: 'client' | 'internal' | 'admin' | 'super-admin'
): void {
  const allKeys = new Set<string>();
  for (const def of Object.values(REALTIME_EVENT_MAP)) {
    if (def.affectedPortals.includes(portal)) {
      for (const key of def.queryKeysToInvalidate) {
        allKeys.add(key);
      }
    }
  }
  for (const key of allKeys) {
    queryClient.invalidateQueries({ queryKey: [key] });
  }
}

/**
 * Get toast message for a realtime event, if applicable.
 */
export function getEventToastMessage(table: string, eventType: string): string | null {
  const def = REALTIME_EVENT_MAP[table];
  return def?.toastLabel?.[eventType] || null;
}
