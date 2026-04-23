import React from 'react';
import { Helmet } from 'react-helmet-async';
import { BusinessIntelligenceDashboard } from '@/components/business-intelligence/BusinessIntelligenceDashboard';
import { useAuth } from '@/hooks/useAuth';

const BusinessIntelligencePage: React.FC = () => {
  const { user } = useAuth();
  
  // In a real app, get workspace from user profile or context
  const workspaceId = user?.id || '';

  return (
    <>
      <Helmet>
        <title>Business Intelligence | WorkCentral</title>
        <meta name="description" content="Advanced analytics and business intelligence dashboard for data-driven insights" />
      </Helmet>
      
      <div className="container mx-auto px-4 py-8">
        <BusinessIntelligenceDashboard workspaceId={workspaceId} />
      </div>
    </>
  );
};

export default BusinessIntelligencePage;