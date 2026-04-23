import React from 'react';
import { SalesActivitiesList } from '@/components/sales/SalesActivitiesList';

const ActivitiesPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Sales Activities</h1>
        <p className="text-muted-foreground mt-2">
          Track and manage all sales interactions and activities
        </p>
      </div>
      
      <SalesActivitiesList />
    </div>
  );
};

export default ActivitiesPage;