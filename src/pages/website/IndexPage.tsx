
import React from 'react';
import { Helmet } from "react-helmet-async";
import { Navigate, useLocation } from 'react-router-dom';
import WelcomeSection from "@/components/index/WelcomeSection";
import { useAuth } from "@/hooks/useAuth";
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';

const IndexPage = () => {
  const { user, loading } = useAuth();
  const { currentUserRole, loading: roleLoading } = useUnifiedRoleAccess();
  const location = useLocation();

  // Show loading while checking auth status
  if (loading || roleLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="ml-2">Loading...</p>
      </div>
    );
  }

  // Handle authenticated users - redirect to appropriate dashboard
  if (user && currentUserRole) {
    // Check for specific platform redirects based on URL params or subdomain
    const urlParams = new URLSearchParams(location.search);
    const platform = urlParams.get('platform');
    
    // Check if user has learning role or platform is LMS-focused
    if (platform === 'recraft' || platform === 'learn') {
      return <Navigate to="/student/dashboard" replace />;
    }
    
    // Other authenticated users go to main app dashboard
    return <Navigate to="/app/dashboard" replace />;
  }

  // Unauthenticated users see the public marketing site (handled by MarketingRoutes)
  // This should not happen as this component should only be reached by authenticated users
  return <Navigate to="/" replace />;
};

export default IndexPage;
