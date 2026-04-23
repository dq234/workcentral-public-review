import React from 'react';
import { ComprehensiveCRMDashboard } from '@/components/crm/ComprehensiveCRMDashboard';

const CRMDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">CRM Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Comprehensive customer relationship management
        </p>
      </div>
      
      <ComprehensiveCRMDashboard />
    </div>
  );
};

export default CRMDashboard;