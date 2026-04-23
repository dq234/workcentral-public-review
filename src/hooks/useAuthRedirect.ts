
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './useAuth';
import { useUnifiedRoleAccess } from './useUnifiedRoleAccess';
import { toast } from 'sonner';

export const useAuthRedirect = () => {
  const { user, loading } = useAuth();
  const { defaultPortal } = useUnifiedRoleAccess();
  const location = useLocation();
  const navigate = useNavigate();
  const [intended, setIntended] = useState<string | null>(null);

  // Handle Google auth callback
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const authType = queryParams.get('type');
    
    if (authType === 'google-callback' && user) {
      // Check if there's a stored intended destination
      const storedIntended = sessionStorage.getItem('auth_redirect');
      if (storedIntended && storedIntended !== '/auth' && storedIntended !== '/recruitment/auth') {
        toast.success("Successfully signed in with Google!");
        sessionStorage.removeItem('auth_redirect');
        navigate(storedIntended);
        return;
      }
      toast.success("Successfully signed in with Google!");
      navigate(defaultPortal);
    }
  }, [user, location.search, navigate, defaultPortal]);

  // Store intended destination from location state or current path
  useEffect(() => {
    if (!user && !loading) {
      const from = (location.state as any)?.from?.pathname;
      const fromSearch = (location.state as any)?.from?.search || '';
      
      if (from && from !== '/auth' && from !== '/recruitment/auth') {
        const fullPath = from + fromSearch;
        console.log(`📍 Storing intended destination: ${fullPath}`);
        sessionStorage.setItem('auth_redirect', fullPath);
        setIntended(fullPath);
      } else if (location.pathname !== '/auth' && location.pathname !== '/recruitment/auth' && location.pathname !== '/') {
        const fullPath = location.pathname + location.search;
        console.log(`📍 Storing current path as intended: ${fullPath}`);
        sessionStorage.setItem('auth_redirect', fullPath);
        setIntended(fullPath);
      }
    }
  }, [user, loading, location]);

  // Redirect to intended destination after successful auth
  useEffect(() => {
    if (user && !loading) {
      // First check sessionStorage for stored redirect (e.g., from course enrollment)
      const storedIntended = sessionStorage.getItem('auth_redirect');
      const redirectPath = storedIntended || intended;
      
      if (redirectPath && redirectPath !== '/auth' && redirectPath !== '/recruitment/auth' && redirectPath !== '/') {
        console.log(`✅ Redirecting to intended destination: ${redirectPath}`);
        toast.success("Successfully signed in!");
        sessionStorage.removeItem('auth_redirect');
        navigate(redirectPath, { replace: true });
        setIntended(null);
        return; // Exit early to prevent defaultPortal redirect
      }
    }
  }, [user, loading, intended, navigate]);

  return { intended };
};
