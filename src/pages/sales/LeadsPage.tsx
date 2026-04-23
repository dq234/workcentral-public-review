import React from 'react';
import { SalesLeadsList } from '@/components/sales/SalesLeadsList';

const LeadsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Sales Leads</h1>
        <p className="text-muted-foreground mt-2">
          Manage and track your sales leads through the entire lifecycle
        </p>
      </div>
      
      <SalesLeadsList />
    </div>
  );
};

export default LeadsPage;