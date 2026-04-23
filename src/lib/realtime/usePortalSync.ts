/**
 * usePortalSync — lightweight hook for components that need
 * to listen for specific cross-portal change events.
 * 
 * Built on top of the CustomEvent dispatched by useCrossPortalSync.
 */

import { useEffect, useCallback } from 'react';

interface PortalChangeEvent {
  table: string;
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  record: any;
  oldRecord: any;
}

/**
 * Subscribe to cross-portal change events for specific tables.
 */
export function usePortalSync(
  tables: string[],
  callback: (event: PortalChangeEvent) => void
): void {
  const handler = useCallback(
    (e: Event) => {
      const detail = (e as CustomEvent<PortalChangeEvent>).detail;
      if (tables.includes(detail.table)) {
        callback(detail);
      }
    },
    [tables.join(','), callback]
  );

  useEffect(() => {
    window.addEventListener('cross-portal-change', handler);
    return () => window.removeEventListener('cross-portal-change', handler);
  }, [handler]);
}

export default usePortalSync;
