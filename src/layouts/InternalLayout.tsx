import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { UnifiedLayout } from './UnifiedLayout';
import { internalPortalNavigation } from '@/config/navigation/internal-portal';
import { hubOperationsNavigation } from '@/config/navigation/hub-operations';
import { useOptimizedAuth } from '@/hooks/useOptimizedAuth';
import { useNotifications } from '@/context/UnifiedNotificationContext';
import { InternalBottomNav } from '@/components/navigation/InternalBottomNav';
import { ProductionBadge } from '@/components/ui/ProductionBadge';
import { Loader2 } from 'lucide-react';

import { useStaffEntitlements } from '@/hooks/useStaffEntitlements';

// DEV-only imports for navigation integrity check
import { runNavigationIntegrityCheck } from '@/devtools/navigation-integrity';
import { INTERNAL_ROUTE_PATHS } from '@/devtools/internal-route-paths';

interface InternalLayoutProps {
  children?: React.ReactNode;
}

export function InternalLayout({ children }: InternalLayoutProps) {
  const { user } = useOptimizedAuth();
  const { unreadCount } = useNotifications();
  
  // P0-1: SECURITY — All role derivation from DB entitlements ONLY.
  // NO email-domain shortcuts. NO user_metadata/app_metadata fallbacks.
  // Roles come exclusively from useStaffEntitlements → user_roles table.
  // This was previously an email-domain bypass (audit P0-1 fix).
  const { appRole, internalTeamRole, loading: entitlementsLoading, allowedPortals } = useStaffEntitlements();

  // P1-C: DEV-only navigation integrity check — must be above any early return
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    
    runNavigationIntegrityCheck({
      nav: internalPortalNavigation,
      routePaths: INTERNAL_ROUTE_PATHS,
      scopePrefix: '/internal',
    });
  }, []);
  
  // Guard: don't render the layout shell until entitlements have resolved.
  if (entitlementsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm">Loading portal...</p>
        </div>
      </div>
    );
  }

  // Pass BOTH appRole and internalTeamRole so sidebar filters by department
  const roles: string[] = [];
  if (appRole) roles.push(appRole);
  if (internalTeamRole) roles.push(internalTeamRole);
  if (roles.length === 0) roles.push('member');
  
  return (
    <UnifiedLayout
      title="Internal Operations"
      navigation={internalPortalNavigation}
      userRole={roles}
      unreadCount={unreadCount}
      breadcrumbs={[
        { label: 'Internal Portal', href: '/internal' },
        { label: 'Dashboard' }
      ]}
      backLink={{
        label: 'Main App',
        href: '/app/dashboard'
      }}
      mobileNav={<InternalBottomNav />}
    >
      {children || <Outlet />}
    </UnifiedLayout>
  );
}

export default InternalLayout;
