import React from 'react';
import { DealsList } from '@/components/crm/DealsList';

const OpportunitiesPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Opportunities</h1>
        <p className="text-muted-foreground mt-2">
          Track sales opportunities and deals in your pipeline
        </p>
      </div>
      
      <DealsList />
    </div>
  );
};

export default OpportunitiesPage;