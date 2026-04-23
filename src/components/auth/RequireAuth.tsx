
import { ReactNode, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useSecurityMonitoring } from "@/hooks/security/useSecurityMonitoring";
import { toast } from "sonner";
import { trackEvent } from "@/lib/analytics";
import { useWorkspace } from "@/hooks/useWorkspace";

interface RequireAuthProps {
  children: ReactNode;
}

const RequireAuth = ({ children }: RequireAuthProps) => {
  const { user, session, loading } = useAuth();
  const { logSecurityEvent } = useSecurityMonitoring();
  const location = useLocation();
  const { activeWorkspace } = useWorkspace();
  
  useEffect(() => {
    if (!loading && !user) {
      toast.error("Please sign in to access this page");
      logSecurityEvent('unauthorized_access_attempt', 'medium', {
        path: location.pathname,
        userAgent: navigator.userAgent,
      });
      trackEvent(
        'nav_error',
        { type: 'unauthorized_access', path: location.pathname, userAgent: navigator.userAgent },
        { workspaceId: activeWorkspace?.id }
      );
    }
  }, [user, loading, location.pathname, logSecurityEvent, activeWorkspace?.id]);


  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="ml-2">Verifying authentication...</p>
      </div>
    );
  }

  // Redirect to auth page if not authenticated
  if (!user) {
    console.log("Redirecting to auth page from:", location.pathname);
    // Store the current location so we can redirect back after login
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // If authenticated, render children
  return <>{children}</>;
};

export default RequireAuth;
