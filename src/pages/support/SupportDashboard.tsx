import React from 'react';
import { ComprehensiveSupportDashboard } from '@/components/support/ComprehensiveSupportDashboard';

const SupportDashboard: React.FC = () => {
  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Support Dashboard</h1>
        <p className="text-muted-foreground">
          Manage customer support tickets, live chat, and service analytics
        </p>
      </div>
      
      <ComprehensiveSupportDashboard />
    </div>
  );
};

export default SupportDashboard;