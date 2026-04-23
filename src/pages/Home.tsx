
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { useAuth } from '@/hooks/useAuth';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

const Home: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { appRole, loading: roleLoading, defaultPortal } = useUnifiedRoleAccess();

  // Show loading while determining user role
  if (authLoading || roleLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner />
        <p className="ml-2">Loading...</p>
      </div>
    );
  }

  // If not authenticated, redirect to auth
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Use the unified role access to determine the correct portal
  return <Navigate to={defaultPortal} replace />;
};

export default Home;
