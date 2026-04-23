
import React, { useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import ImprovedAuthForm from '@/components/auth/ImprovedAuthForm';

interface AuthProps {
  initialTab?: 'signin' | 'signup' | 'chat';
  isLMSMode?: boolean;
  defaultRedirect?: string;
}

const Auth: React.FC<AuthProps> = ({ initialTab = 'signin', isLMSMode = false, defaultRedirect }) => {
  const navigate = useNavigate();
  const { tab } = useParams();
  const [searchParams] = useSearchParams();
  const { user, loading } = useAuth();
  const { defaultPortal, loading: roleLoading } = useUnifiedRoleAccess();

  const returnTo = searchParams.get('returnTo') || defaultRedirect || defaultPortal;
  const activeTab = (tab as 'signin' | 'signup') || initialTab;

  useEffect(() => {
    if (!loading && !roleLoading && user) {
      console.log('User is authenticated, redirecting to:', returnTo);
      navigate(returnTo, { replace: true });
    }
  }, [user, loading, roleLoading, navigate, returnTo]);

  const handleAuthSuccess = () => {
    navigate(returnTo, { replace: true });
  };

  if (loading || roleLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (user) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <ImprovedAuthForm
          onSuccess={handleAuthSuccess}
          defaultTab={activeTab === 'chat' ? 'signin' : activeTab}
        />
      </div>
    </div>
  );
};

export default Auth;
