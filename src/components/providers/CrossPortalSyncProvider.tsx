/**
 * CrossPortalSyncProvider
 * 
 * Mounts the cross-portal realtime sync hook at the layout level.
 * Placed inside authenticated layout wrappers to ensure all portals
 * receive realtime updates without manual refresh.
 * 
 * Usage:
 *   <CrossPortalSyncProvider showToasts={true}>
 *     {children}
 *   </CrossPortalSyncProvider>
 */
import React from 'react';
import { useCrossPortalSync } from '@/hooks/useCrossPortalSync';

interface CrossPortalSyncProviderProps {
  children: React.ReactNode;
  /** Show toast notifications for realtime changes */
  showToasts?: boolean;
  /** Limit to specific table groups */
  tables?: ('bookings' | 'finance' | 'visitors' | 'notifications')[];
  /** Workspace scope filter */
  workspaceId?: string;
}

export const CrossPortalSyncProvider: React.FC<CrossPortalSyncProviderProps> = ({
  children,
  showToasts = false,
  tables,
  workspaceId,
}) => {
  useCrossPortalSync({ showToasts, tables, workspaceId });
  return <>{children}</>;
};

export default CrossPortalSyncProvider;
