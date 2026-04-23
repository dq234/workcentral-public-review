
import React, { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { InternalLayout as NewInternalLayout } from '@/layouts/InternalLayout';
import PortalNavigator from '@/components/navigation/PortalNavigator';
import UserProfileDropdown from '@/components/navigation/UserProfileDropdown';

import { initAnalytics, trackEvent, incrementClickCount } from '@/lib/analytics';
import { useWorkspace } from '@/hooks/useWorkspace';
import GlobalCommandPalette from '@/components/ui/enhanced/GlobalCommandPalette';
import { useUnifiedRealTimeNotifications } from '@/hooks/useUnifiedRealTimeNotifications';
import { CrossPortalSyncProvider } from '@/components/providers/CrossPortalSyncProvider';

interface InternalLayoutProps {
  children?: React.ReactNode;
}

const InternalLayout: React.FC<InternalLayoutProps> = ({ children }) => {
  const location = useLocation();
  const { activeWorkspace } = useWorkspace();
  const startTimeRef = useRef<number | null>(null);
  const firstClickTrackedRef = useRef<boolean>(false);

  // Initialize unified real-time notifications
  useUnifiedRealTimeNotifications();

  useEffect(() => {
    initAnalytics();
    firstClickTrackedRef.current = false;
    startTimeRef.current = Date.now();
    trackEvent('route_view', { path: location.pathname }, { workspaceId: activeWorkspace?.id });
  }, [location.pathname, activeWorkspace?.id]);

  return (
    <div
        onClick={(e) => {
          const target = e.target as HTMLElement;
          const anchor = target.closest('a');
          const button = target.closest('button');
          const isAction = Boolean(anchor || button);
          if (isAction) {
            const clicks = incrementClickCount();
            if (!firstClickTrackedRef.current && startTimeRef.current) {
              firstClickTrackedRef.current = true;
              const ms = Date.now() - startTimeRef.current;
              trackEvent('time_to_first_click', { ms, path: location.pathname, label: anchor?.textContent || (button as HTMLElement | null)?.textContent || '' }, { workspaceId: activeWorkspace?.id });
            }
            trackEvent('nav_click', { to: (anchor as HTMLAnchorElement | null)?.getAttribute('href') || null, path: location.pathname, clicks }, { workspaceId: activeWorkspace?.id });
          }
        }}
      >
        <CrossPortalSyncProvider showToasts={true} workspaceId={activeWorkspace?.id}>
          <NewInternalLayout>
            <div className="container mx-auto px-6 py-6">
              {children || <Outlet />}
            </div>
            <GlobalCommandPalette />
          </NewInternalLayout>
        </CrossPortalSyncProvider>
      </div>
  );
};

export default InternalLayout;
