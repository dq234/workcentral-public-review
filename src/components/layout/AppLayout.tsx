
import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useLocation, Navigate, Outlet } from 'react-router-dom';
import { LoadingPage } from '@/components/loading/LoadingPage';
import { Toaster } from '@/components/ui/toaster';
import WorkspaceErrorBoundary from '@/components/workspace/WorkspaceErrorBoundary';
import { CrossPortalSyncProvider } from '@/components/providers/CrossPortalSyncProvider';

interface AppLayoutProps {
  children?: React.ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingPage />;
  }

  // Let PortalRouter handle authentication redirects instead
  if (!user) {
    console.log('AppLayout: No user - letting PortalRouter handle redirect');
    return null; // Let PortalRouter handle the redirect
  }

  return (
    <WorkspaceErrorBoundary>
      <CrossPortalSyncProvider tables={['bookings', 'finance', 'notifications']}>
        <div className="min-h-screen bg-background">
          <main className="w-full">
            {children || <Outlet />}
          </main>
          <Toaster />
        </div>
      </CrossPortalSyncProvider>
    </WorkspaceErrorBoundary>
  );
};

export default AppLayout;
