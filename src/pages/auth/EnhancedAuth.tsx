import React, { useState, useEffect } from 'react';
import { Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/hooks/useAuth';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import Auth from './Auth';
import { toast } from 'sonner';

const EnhancedAuth: React.FC = () => {
  const { user, loading } = useAuth();
  const { currentUserRole, loading: roleLoading, defaultPortal } = useUnifiedRoleAccess();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  
  const redirectTo = searchParams.get('redirect');
  const platform = searchParams.get('platform');
  const error = searchParams.get('error');

  useEffect(() => {
    if (error === 'insufficient_permissions') {
      toast.error('You do not have permission to access that area. Please sign in with appropriate credentials.');
    }
  }, [error]);

  // Show loading while checking auth
  if (loading || roleLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="ml-2">Verifying authentication...</p>
      </div>
    );
  }

  // If user is already authenticated, redirect appropriately
  if (user && currentUserRole) {
    // Handle specific redirect requests for LMS
    if (redirectTo === 'student' || platform === 'recraft' || platform === 'learn') {
      return <Navigate to="/student/dashboard" replace />;
    }
    
    // Handle role-based redirects
    // Default redirect based on user type will be handled by role-based routing
    
    // Default redirect to main app
    const from = location.state?.from?.pathname || defaultPortal;
    return <Navigate to={from} replace />;
  }

  // Determine which version of auth to show based on context
  const isLMSContext = redirectTo === 'student' || platform === 'recraft' || platform === 'learn';

  return (
    <>
      <Helmet>
        <title>
          {isLMSContext ? 'Sign In to Recraft | WorkCentral Learning Platform' : 'Sign In | WorkCentral'}
        </title>
        <meta 
          name="description" 
          content={
            isLMSContext 
              ? 'Access your Recraft learning dashboard and continue your professional development journey.'
              : 'Sign in to your WorkCentral account to access your business workspace and services.'
          } 
        />
      </Helmet>
      
      <div className={`min-h-screen ${isLMSContext ? 'bg-gradient-to-br from-primary/5 to-secondary/5' : 'bg-background'}`}>
        <Auth 
          isLMSMode={isLMSContext}
          defaultRedirect={redirectTo === 'student' ? '/student/dashboard' : undefined}
        />
      </div>
    </>
  );
};

export default EnhancedAuth;