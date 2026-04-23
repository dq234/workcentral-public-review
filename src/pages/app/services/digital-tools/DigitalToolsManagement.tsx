
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';

// Import refactored components
import ManagementLoadingState from './components/management/ManagementLoadingState';
import ManagementErrorState from './components/management/ManagementErrorState';
import ManagementHeader from './components/management/ManagementHeader';
import DigitalToolSubscriptionDetails from './components/management/DigitalToolSubscriptionDetails';
import ManagementTabs from './components/management/ManagementTabs';
import { Card } from '@/components/ui/card';
import AIToolsIntegration from '../../tools/components/AIToolsIntegration';
import CrossToolIntegration from '../../tools/components/CrossToolIntegration';

const DigitalToolsManagement: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState('overview');
  
  // Mock loading state (would be replaced with actual data fetching)
  const [loading, setLoading] = useState(false);
  // Mock error state
  const [error, setError] = useState(false);
  // Mock digital tool data
  const digitalTool = {
    id: id || '',
    name: 'Business Analytics Platform',
    type: 'Analytics',
    subscription_tier: 'Professional',
    status: 'active',
    users_count: 5,
    max_users: 10,
    features: [
      'Real-time analytics dashboard',
      'Custom report builder',
      'Data visualization tools',
      'API integrations',
      'Email reports'
    ],
    purchase_date: new Date().toISOString(),
    renewal_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    monthly_cost: 199,
  };
  
  if (loading) {
    return <ManagementLoadingState />;
  }
  
  if (error) {
    return <ManagementErrorState />;
  }
  
  return (
    <div className="container mx-auto px-4 py-6 max-w-5xl animate-fade-in">
      <ManagementHeader />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-3 p-6 shadow-sm border-muted/40 bg-card/60 backdrop-blur-sm">
          <DigitalToolSubscriptionDetails 
            name={digitalTool.name}
            subscriptionTier={digitalTool.subscription_tier}
            purchaseDate={digitalTool.purchase_date}
          />
        </Card>
      </div>
      
      {/* AI Integration */}
      <div className="mb-6">
        <AIToolsIntegration toolContext={digitalTool.type.toLowerCase()} showExtendedPanel={true} />
      </div>
      
      <ManagementTabs 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        digitalTool={digitalTool}
      />
      
      {/* Cross-tool integration */}
      <div className="mt-6">
        <CrossToolIntegration 
          currentToolId={id || ''}
          currentToolName={digitalTool.name}
        />
      </div>
    </div>
  );
};

export default DigitalToolsManagement;
