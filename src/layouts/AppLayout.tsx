
import React, { useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useLocation, Navigate, Outlet } from 'react-router-dom';
import { LoadingPage } from '@/components/loading/LoadingPage';
import { Toaster } from '@/components/ui/toaster';
import { ProductionBadge } from '@/components/ui/ProductionBadge';
import AppSidebar from '@/components/app/AppSidebar';
import MobileWorkSwitcher from '@/components/app/MobileWorkSwitcher';
import { initAnalytics, trackEvent, incrementClickCount } from '@/lib/analytics';
import { useWorkspace } from '@/hooks/useWorkspace';

interface AppLayoutProps {
  children?: React.ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const { activeWorkspace } = useWorkspace();
  const startTimeRef = useRef<number | null>(null);
  const firstClickTrackedRef = useRef<boolean>(false);

  useEffect(() => {
    initAnalytics();
    firstClickTrackedRef.current = false;
    startTimeRef.current = Date.now();

    trackEvent('route_view', { path: location.pathname }, { workspaceId: activeWorkspace?.id });

    const handleBeforeUnload = () => {
      const clicks = sessionStorage.getItem('wc_click_count') || '0';
      const durationMs = startTimeRef.current ? Date.now() - startTimeRef.current : null;
      trackEvent('session_end', { clicks: Number(clicks), durationMs }, { workspaceId: activeWorkspace?.id });
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [location.pathname, activeWorkspace?.id]);

  if (loading) {
    return <LoadingPage />;
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex w-full min-h-screen">
        <AppSidebar />
        <main
          className="flex-1 w-full"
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
                trackEvent(
                  'time_to_first_click',
                  { ms, path: location.pathname, label: anchor?.textContent || (button as HTMLElement | null)?.textContent || '' },
                  { workspaceId: activeWorkspace?.id }
                );
              }
              trackEvent(
                'nav_click',
                { to: (anchor as HTMLAnchorElement | null)?.getAttribute('href') || null, path: location.pathname, clicks },
                { workspaceId: activeWorkspace?.id }
              );
            }
          }}
        >
          {children || <Outlet />}
        </main>
        <footer className="fixed bottom-0 right-0 p-2 z-10">
          <ProductionBadge />
        </footer>
      </div>
      <MobileWorkSwitcher />
      <Toaster />
    </div>
  );
};

export default AppLayout;
